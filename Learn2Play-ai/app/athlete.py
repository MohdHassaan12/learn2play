"""Reads an athlete's current state from MongoDB for the coach and recommender."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

from bson import ObjectId


def oid(x) -> ObjectId | None:
    try:
        return ObjectId(str(x))
    except Exception:
        return None


def snapshot(db, student_id: str) -> dict | None:
    sid = oid(student_id)
    user = db.users.find_one({"_id": sid}) if sid else None
    if not user:
        return None
    sports = [s["name"] for s in db.sports.find({"_id": {"$in": user.get("interestedSports") or []}})]
    enrolled = list(db.courses.find({"_id": {"$in": user.get("enrolledCourses") or []}}))
    prog = {str(p["course"]): p for p in db.progresses.find({"student": sid})}
    courses = []
    for c in enrolled:
        p = prog.get(str(c["_id"]), {})
        done = {str(m) for m in p.get("completedModules", [])}
        mods = c.get("modules") or []
        courses.append(
            {
                "id": str(c["_id"]),
                "title": c.get("courseTitle"),
                "sport": c.get("courseCategory"),
                "percent": p.get("percent", 0),
                "nextModules": [m["title"] for m in mods if str(m["_id"]) not in done][:2],
                "mentorFeedback": [f.get("message") for f in (p.get("feedback") or [])][-2:],
            }
        )
    since = datetime.now(timezone.utc) - timedelta(days=28)
    logs = list(db.practicelogs.find({"student": sid, "date": {"$gte": since}}).sort("date", -1).limit(20))
    analyses = list(db.videoanalyses.find({"student": sid, "status": "done", "result.overallScore": {"$exists": True}}).sort("createdAt", -1).limit(3))
    return {
        "name": user.get("firstname") or user.get("username") or "Athlete",
        "interestedSports": sports,
        "enrolledCourseIds": [str(c["_id"]) for c in enrolled],
        "courses": courses,
        "practiceLast28Days": {
            "sessions": len(logs),
            "minutes": sum(l.get("durationMinutes", 0) for l in logs),
            "recent": [f"{l.get('drill')} ({l.get('durationMinutes')} min, self-rating {l.get('selfRating', '-')})" for l in logs[:5]],
        },
        "videoAnalyses": [
            {
                "date": a.get("createdAt").strftime("%Y-%m-%d") if a.get("createdAt") else None,
                "drill": a.get("drill"),
                "score": (a.get("result") or {}).get("overallScore"),
                "confidence": (a.get("result") or {}).get("confidence"),
                "needsWork": [
                    {"metric": m["label"], "value": m["value"], "unit": m["unit"], "target": m["target"]}
                    for m in (a.get("result") or {}).get("metrics", [])
                    if m.get("status") != "ok"
                ],
            }
            for a in analyses
        ],
    }
