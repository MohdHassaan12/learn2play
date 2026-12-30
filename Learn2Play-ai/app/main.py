"""Learn2Play AI service (FastAPI).

Endpoints:
  GET  /health
  POST /analyze           multipart: video, sport, drill, kickingFoot -> technique analysis
  POST /coach/chat        {studentId, message, history} -> grounded coaching reply (Claude)
  GET  /recommend/{id}    hybrid course + drill recommendations
All endpoints except /health require the X-Internal-Key header when AI_INTERNAL_KEY is set,
so only the Node backend can call this service.
"""
from __future__ import annotations

import os
import shutil
import tempfile

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile
from pydantic import BaseModel, Field
from pymongo import MongoClient

from . import coach as coach_mod
from .athlete import snapshot
from .football import AnalysisError, analyze_kick
from .knowledge import Retriever
from .pose import VideoTooLong, extract_pose
from .recommend import recommend
from .render import keyframes, pose_only_summary

MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017/Learn2Play")
INTERNAL_KEY = os.environ.get("AI_INTERNAL_KEY", "")
MAX_UPLOAD_MB = int(os.environ.get("MAX_UPLOAD_MB", "80"))

app = FastAPI(title="Learn2Play AI", version="0.1.0")
_db = None
_retriever = None


def db():
    global _db
    if _db is None:
        _db = MongoClient(MONGO_URL, serverSelectionTimeoutMS=3000).get_default_database()
    return _db


def retriever() -> Retriever:
    global _retriever
    if _retriever is None:
        _retriever = Retriever(db())
    return _retriever


def internal(x_internal_key: str | None = Header(default=None)):
    if INTERNAL_KEY and x_internal_key != INTERNAL_KEY:
        raise HTTPException(status_code=401, detail="Unauthorized")


@app.get("/health")
def health():
    return {"ok": True, "service": "learn2play-ai", "coachConfigured": bool(os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN") or os.environ.get("ANTHROPIC_PROFILE"))}


@app.post("/analyze", dependencies=[Depends(internal)])
def analyze(
    video: UploadFile = File(...),
    sport: str = Form("football"),
    drill: str = Form("shot"),
    kickingFoot: str | None = Form(None),
):
    suffix = os.path.splitext(video.filename or "")[1].lower() or ".mp4"
    if suffix not in {".mp4", ".mov", ".webm", ".avi", ".m4v", ".mkv"}:
        raise HTTPException(400, "Unsupported video type")
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        shutil.copyfileobj(video.file, tmp, length=1024 * 1024)
        path = tmp.name
    try:
        if os.path.getsize(path) > MAX_UPLOAD_MB * 1024 * 1024:
            raise HTTPException(413, f"Video is larger than {MAX_UPLOAD_MB} MB")
        try:
            seq = extract_pose(path)
        except VideoTooLong as e:
            raise HTTPException(422, str(e))
        except ValueError as e:
            raise HTTPException(422, str(e))
        if sport.lower() != "football":
            return {"sport": sport, "supported": False, "message": f"Detailed technique analysis for {sport} is coming next. Pose tracking ran successfully.", **pose_only_summary(seq)}
        try:
            result = analyze_kick(seq, drill=drill, kicking_foot=kickingFoot)
        except AnalysisError as e:
            raise HTTPException(422, str(e))
        result["supported"] = True
        result["keyframes"] = keyframes(path, seq, result)
        return result
    finally:
        os.unlink(path)


class ChatIn(BaseModel):
    studentId: str
    message: str = Field(min_length=1, max_length=2000)
    history: list[dict] = []


@app.post("/coach/chat", dependencies=[Depends(internal)])
def coach_chat(body: ChatIn):
    athlete = snapshot(db(), body.studentId)
    sport = (athlete or {}).get("interestedSports", [None])[0] if athlete and athlete.get("interestedSports") else None
    passages = retriever().search(body.message, k=5, sport=sport)
    try:
        return coach_mod.ask(body.message, body.history, athlete, passages)
    except coach_mod.CoachUnavailable as e:
        if os.environ.get("COACH_OFFLINE_FALLBACK", "true") == "true":
            out = coach_mod.offline_reply(athlete, passages)
            out["notice"] = str(e)
            return out
        raise HTTPException(503, str(e))


@app.get("/recommend/{student_id}", dependencies=[Depends(internal)])
def recommendations(student_id: str):
    athlete = snapshot(db(), student_id)
    return recommend(db(), student_id, athlete)
