"""Builds the coaching knowledge base from MongoDB and retrieves relevant passages (TF-IDF)."""
from __future__ import annotations

import re
import time

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .references.football import DRILLS, KICK_METRICS

TAG = re.compile(r"<[^>]+>")
WORD = re.compile(r"[a-z0-9]+")
STOP = {"the", "a", "an", "and", "or", "to", "of", "in", "on", "for", "with", "my", "i", "how", "do", "is", "it", "your", "you", "at", "be", "can", "what"}


def tokens(text: str) -> list[str]:
    """Lowercase, drop stop words, crude suffix stemming (shooting/shoot/shots -> shoot/shot)."""
    out = []
    for w in WORD.findall(text.lower()):
        if w in STOP:
            continue
        for suf in ("ing", "ed", "er", "es", "s"):
            if len(w) > 4 and w.endswith(suf):
                w = w[: -len(suf)]
                break
        out.append(w)
    return out


DRILL_WORDS = {"shot": "shoot shooting shot strike finish power", "pass": "pass passing short accuracy"}


def clean(html: str | None) -> str:
    return re.sub(r"\s+", " ", TAG.sub(" ", html or "")).strip()


def build_passages(db) -> list[dict]:
    passages: list[dict] = []
    for c in db.courses.find({"status": "publish"}):
        text = " ".join(
            [clean(c.get("aboutCourse")), " ".join(c.get("learnItems") or []), " ".join(m.get("title", "") for m in c.get("modules") or [])]
        )
        passages.append({"source": f"Course: {c.get('courseTitle')}", "sport": (c.get("courseCategory") or "").lower(), "text": text, "courseId": str(c["_id"])})
    for s in db.sports.find():
        name = s.get("name", "")
        passages.append({"source": f"{name} rules", "sport": name.lower(), "text": " ".join(s.get("rules") or [])})
        passages.append({"source": f"{name} key skills", "sport": name.lower(), "text": " ".join(f"{k.get('name')}: {k.get('description')}" for k in s.get("keySkills") or [])})
        for r in s.get("roadmap") or []:
            passages.append({"source": f"{name} roadmap: {r.get('stage')}", "sport": name.lower(), "text": f"{r.get('level')} stage, about {r.get('typicalDurationWeeks')} weeks. Goals: " + "; ".join(r.get("goals") or [])})
    for drill, specs in KICK_METRICS.items():
        for key, spec in specs.items():
            passages.append({"source": f"Football {drill} technique: {spec['label']}", "sport": "football", "text": f"{DRILL_WORDS.get(drill, '')}. {spec['label']}. Target {spec['target']} {spec['unit']}. {spec['low']} {spec['high']} Drills: {'; '.join(DRILLS.get(key, []))}"})
    return passages


class Retriever:
    """Small in-memory TF-IDF index, rebuilt at most every `ttl` seconds."""

    def __init__(self, db, ttl: int = 300):
        self.db, self.ttl, self.built_at = db, ttl, 0.0
        self.passages: list[dict] = []
        self.vec = self.matrix = None

    def _ensure(self):
        if self.vec is not None and time.time() - self.built_at < self.ttl:
            return
        self.passages = build_passages(self.db)
        if not self.passages:
            self.vec = None
            return
        self.vec = TfidfVectorizer(tokenizer=tokens, lowercase=False, token_pattern=None, ngram_range=(1, 2), sublinear_tf=True)
        self.matrix = self.vec.fit_transform([p["source"] + " " + p["text"] for p in self.passages])
        self.built_at = time.time()

    def search(self, query: str, k: int = 5, sport: str | None = None) -> list[dict]:
        self._ensure()
        if self.vec is None:
            return []
        sims = cosine_similarity(self.vec.transform([query]), self.matrix)[0]
        if sport:
            for i, p in enumerate(self.passages):
                if p["sport"] == sport.lower():
                    sims[i] += 0.05
        order = sims.argsort()[::-1][:k]
        return [{**self.passages[i], "score": round(float(sims[i]), 3)} for i in order if sims[i] > 0.02]
