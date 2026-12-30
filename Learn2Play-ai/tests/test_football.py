import numpy as np
import pytest

from app.football import AnalysisError, analyze_kick, metric_score
from app.synthetic import make_kick


def values(r):
    return {m["key"]: m["value"] for m in r["metrics"]}


@pytest.mark.parametrize("fps,tol", [(30, 6), (60, 3)])
def test_recovers_known_angles(fps, tol):
    r = analyze_kick(make_kick(fps=fps, backswing_knee_flexion=110, support_knee_flexion=25, trunk_lean_back=5, arm_abduction=60), "shot")
    v = values(r)
    assert abs(v["backswing_knee_flexion"] - 110) <= tol
    assert abs(v["support_knee_flexion"] - 25) <= tol
    assert abs(v["trunk_lean_at_impact"] - 5) <= 1
    assert abs(v["arm_balance"] - 60) <= 2
    assert r["kickingFoot"] == "right"
    assert r["overallScore"] >= 90


def test_contact_time_near_ground_truth():
    r = analyze_kick(make_kick(fps=60, kick_time=1.2), "shot")
    assert abs(r["phases"]["contact"]["time"] - 1.2) < 0.08
    assert r["phases"]["backswing"]["time"] < r["phases"]["contact"]["time"] <= r["phases"]["followThrough"]["time"]


def test_left_foot_and_faults_are_flagged():
    r = analyze_kick(make_kick(fps=60, kicking_foot="left", trunk_lean_back=25, backswing_knee_flexion=50), "shot")
    status = {m["key"]: m["status"] for m in r["metrics"]}
    assert r["kickingFoot"] == "left"
    assert status["trunk_lean_at_impact"] == "high"
    assert status["backswing_knee_flexion"] == "low"
    assert r["overallScore"] < 75
    assert any(m["drills"] for m in r["metrics"] if m["status"] != "ok")


def test_mirrored_video_gives_same_lean_sign():
    seq = make_kick(fps=60, trunk_lean_back=12)
    seq.image[..., 0] = 1.0 - seq.image[..., 0]  # player now kicks right-to-left
    seq.world[..., 0] = -seq.world[..., 0]
    v = values(analyze_kick(seq, "shot"))
    assert abs(v["trunk_lean_at_impact"] - 12) <= 1


def test_no_player_detected():
    seq = make_kick()
    seq.detected[:] = False
    with pytest.raises(AnalysisError):
        analyze_kick(seq)


def test_standing_still_is_not_a_kick():
    seq = make_kick()
    seq.image[:] = seq.image[0]
    seq.world[:] = seq.world[0]
    with pytest.raises(AnalysisError, match="No kick"):
        analyze_kick(seq)


def test_metric_score_shape():
    spec = {"target": [10, 20], "tolerance": 10}
    assert metric_score(15, spec) == (100.0, "ok")
    assert metric_score(5, spec) == (50.0, "low")
    assert metric_score(35, spec) == (0.0, "high")


def test_unknown_drill():
    with pytest.raises(AnalysisError):
        analyze_kick(make_kick(), "bicycle")
