"""Hybrid recommender: content similarity + co-enrollment (collaborative) + rating prior.

Also suggests drills from the athlete's weakest video-analysis metrics and the next
lessons in courses they've started.
"""
from __future__ import annotations

from collections import Counter

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .athlete import oid
from .knowledge import clean
from .references.football import DRILLS, KICK_METRICS

W_CONTENT, W_COLLAB, W_POP = 0.5, 0.3, 0.2
LABEL_TO_KEY = {spec["label"]: key for d in KICK_METRICS.values() for key, spec in d.items()}


def _course_doc(c: dict) -> str:
    return " ".join([c.get("courseTitle") or "", (c.get("courseCategory") or "") + " " * 1, clean(c.get("aboutCourse")), " ".join(c.get("learnItems") or []), " ".join(c.get("tagItems") or [])])


def recommend(db, student_id: str, athlete: dict | None, k: int = 4) -> dict:
    sid = oid(student_id)
    courses = list(db.courses.find({"status": "publish"}))
    if not courses:
        return {"courses": [], "drills": [], "nextLessons": []}
    enrolled = set(athlete["enrolledCourseIds"]) if athlete else set()
    ids = [str(c["_id"]) for c in courses]

    # Content: profile = interested sports (weighted) + enrolled course text + weak areas
    profile_parts = []
    if athlete:
        profile_parts += [s for s in athlete["interestedSports"] for _ in range(3)]
        profile_parts += [_course_doc(c) for c in courses if str(c["_id"]) in enrolled]
        for a in athlete["videoAnalyses"]:
            profile_parts += [n["metric"] for n in a["needsWork"]] + ["football"]
    profile = " ".join(profile_parts) or "sports training beginner"
    vec = TfidfVectorizer(stop_words="english", sublinear_tf=True)
    mat = vec.fit_transform([_course_doc(c) for c in courses] + [profile])
    content = cosine_similarity(mat[-1], mat[:-1])[0]

    # Collaborative: co-enrollment with the athlete's courses (item-item, Jaccard)
    users = list(db.users.find({"enrolledCourses": {"$exists": True, "$ne": []}}, {"enrolledCourses": 1}))
    sets = [set(map(str, u.get("enrolledCourses") or [])) for u in users if u["_id"] != sid]
    counts = Counter(c for s in sets for c in s)
    collab = np.zeros(len(courses))
    for j, cid in enumerate(ids):
        for e in enrolled:
            both = sum(1 for s in sets if cid in s and e in s)
            either = counts[cid] + counts[e] - both
            if either:
                collab[j] = max(collab[j], both / either)

    # Popularity prior: Bayesian-smoothed rating x log enrolments
    ratings = {}
    for r in db.reviews.aggregate([{"$group": {"_id": "$course", "avg": {"$avg": "$rating"}, "n": {"$sum": 1}}}]):
        ratings[str(r["_id"])] = (r["avg"], r["n"])
    m, C = 3.5, 3
    pop = np.array([((ratings.get(cid, (m, 0))[0] * ratings.get(cid, (m, 0))[1] + m * C) / (ratings.get(cid, (m, 0))[1] + C)) / 5 * (1 + np.log1p(counts[cid])) for cid in ids])
    pop = pop / pop.max() if pop.max() > 0 else pop

    score = W_CONTENT * content + W_COLLAB * collab + W_POP * pop
    ranked = [j for j in np.argsort(score)[::-1] if ids[j] not in enrolled][:k]
    out = []
    for j in ranked:
        c = courses[j]
        why = []
        if athlete and (c.get("courseCategory") or "") in athlete["interestedSports"]:
            why.append(f"you're interested in {c.get('courseCategory')}")
        if collab[j] > 0:
            why.append("athletes in your courses also took it")
        if content[j] > 0.1 and not why:
            why.append("matches what you're learning")
        if str(c["_id"]) in ratings:
            why.append(f"rated {ratings[str(c['_id'])][0]:.1f}/5")
        out.append({"courseId": ids[j], "title": c.get("courseTitle"), "sport": c.get("courseCategory"), "score": round(float(score[j]), 3), "why": why or ["popular on Learn2Play"]})

    drills = []
    if athlete and athlete["videoAnalyses"]:
        last = athlete["videoAnalyses"][0]
        for n in last["needsWork"][:2]:
            key = LABEL_TO_KEY.get(n["metric"])
            for d in DRILLS.get(key, [])[:1]:
                drills.append({"drill": d, "because": f"{n['metric']} was {n['value']}{n['unit'] if n['unit'] != '°' else '°'} (target {n['target'][0]}-{n['target'][1]})"})
    next_lessons = [{"course": c["title"], "lesson": c["nextModules"][0]} for c in (athlete["courses"] if athlete else []) if c["nextModules"]][:3]
    return {"courses": out, "drills": drills, "nextLessons": next_lessons}
