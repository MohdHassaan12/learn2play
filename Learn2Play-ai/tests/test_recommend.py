import os

import pytest
from pymongo import MongoClient

from app.athlete import snapshot
from app.recommend import recommend

URL = os.environ.get("TEST_MONGO_URL", "mongodb://localhost:27017/Learn2Play")


@pytest.fixture(scope="module")
def db():
    c = MongoClient(URL, serverSelectionTimeoutMS=1500)
    try:
        c.admin.command("ping")
    except Exception:
        pytest.skip("MongoDB with seed data not available")
    d = c.get_default_database()
    if not d.users.find_one({"email": "student@learn2play.com"}):
        pytest.skip("Seed data not loaded (run npm run seed in Learn2Play-backend)")
    return d


def test_recommends_unenrolled_courses_with_reasons(db):
    u = db.users.find_one({"email": "student@learn2play.com"})
    ath = snapshot(db, str(u["_id"]))
    rec = recommend(db, str(u["_id"]), ath)
    enrolled = set(ath["enrolledCourseIds"])
    assert rec["courses"]
    assert all(c["courseId"] not in enrolled for c in rec["courses"])
    assert all(c["why"] for c in rec["courses"])
    assert rec["nextLessons"]
