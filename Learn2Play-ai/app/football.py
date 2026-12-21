"""Football kick analysis from a pose sequence.

Pipeline: gap-fill + smooth landmarks -> find the kicking foot and the moment of
contact (peak foot speed) -> find backswing, plant and follow-through phases ->
measure technique metrics -> score each against coaching targets.
"""
from __future__ import annotations

import numpy as np

from . import biomech as B
from . import pose as P
from .references.football import DRILLS, KICK_METRICS

SIDES = {
    "left": dict(hip=P.L_HIP, knee=P.L_KNEE, ankle=P.L_ANKLE, foot=P.L_FOOT, shoulder=P.L_SHOULDER, elbow=P.L_ELBOW),
    "right": dict(hip=P.R_HIP, knee=P.R_KNEE, ankle=P.R_ANKLE, foot=P.R_FOOT, shoulder=P.R_SHOULDER, elbow=P.R_ELBOW),
}
OTHER = {"left": "right", "right": "left"}
MIN_KICK_SPEED = 3.0  # trunk lengths per second; below this we don't call it a kick


class AnalysisError(ValueError):
    pass


def metric_score(value: float, spec: dict) -> tuple[float, str]:
    lo, hi = spec["target"]
    tol = spec["tolerance"]
    if lo <= value <= hi:
        return 100.0, "ok"
    gap = lo - value if value < lo else value - hi
    return float(max(0.0, 100.0 * (1 - gap / tol))), ("low" if value < lo else "high")


def _foot_point(px: np.ndarray, side: str) -> np.ndarray:
    s = SIDES[side]
    return B.mid(px[:, s["ankle"]], px[:, s["foot"]])


def analyze_kick(seq: P.PoseSequence, drill: str = "shot", kicking_foot: str | None = None) -> dict:
    if drill not in KICK_METRICS:
        raise AnalysisError(f"Unknown drill '{drill}'. Use one of: {', '.join(KICK_METRICS)}")
    if seq.n < 10 or seq.detected.mean() < 0.5:
        raise AnalysisError("No player was detected clearly in most of the video. Film side-on, full body in frame, good light.")

    t = seq.times
    fps_eff = 1.0 / np.median(np.diff(t)) if len(t) > 1 else 30.0
    sw = max(5, int(round(0.12 * fps_eff)) | 1)  # ~0.12 s smoothing window, odd
    img = B.smooth(B.fill_gaps(seq.image), window=sw)
    world = B.smooth(B.fill_gaps(seq.world), window=sw)
    px = B.to_pixels(img, seq.width, seq.height)
    trunk = B.trunk_length_px(px)
    if not np.isfinite(trunk) or trunk <= 0:
        raise AnalysisError("Could not measure the player's body size. Make sure the whole body is visible.")

    # 1) Kicking foot and contact = frame of peak foot speed
    speeds = {s: B.speed(_foot_point(px, s), t) / trunk for s in SIDES}
    for s in speeds:
        speeds[s] = np.nan_to_num(speeds[s], nan=0.0)
    kick = kicking_foot if kicking_foot in SIDES else max(SIDES, key=lambda s: speeds[s].max())
    sup = OTHER[kick]
    ks, ss = SIDES[kick], SIDES[sup]
    impact = int(np.argmax(speeds[kick]))
    peak_speed = float(speeds[kick][impact])
    if peak_speed < MIN_KICK_SPEED:
        raise AnalysisError("No kick was detected. Trim the clip so it contains one full kick, filmed side-on.")

    win = lambda sec: max(2, int(round(sec * fps_eff)))  # noqa: E731

    # Joint angles from 3D world landmarks (camera-angle robust)
    knee_k = B.angle(world[:, ks["hip"]], world[:, ks["knee"]], world[:, ks["ankle"]])
    knee_s = B.angle(world[:, ss["hip"]], world[:, ss["knee"]], world[:, ss["ankle"]])

    # 2) Backswing = maximum knee bend of kicking leg in the 0.6 s before contact
    b0 = max(0, impact - win(0.6))
    backswing = b0 + int(np.nanargmin(knee_k[b0 : impact + 1])) if impact > b0 else impact

    # 3) Plant = support foot comes to rest before contact
    plant = max(0, impact - 2)
    p0 = max(0, impact - win(0.35))
    for i in range(p0, impact + 1):
        if np.all(speeds[sup][i : impact + 1] < 1.0):
            plant = i
            break

    # 4) Follow-through window = 0.35 s after contact
    f1 = min(seq.n - 1, impact + win(0.35))
    follow = impact + int(np.nanargmax(knee_k[impact : f1 + 1])) if f1 > impact else impact

    # Direction of the kick in the image (+1 = to the right)
    vx = np.gradient(_foot_point(px, kick)[:, 0], t)[impact]
    fwd = 1.0 if vx >= 0 else -1.0

    hip_mid = B.mid(px[:, P.L_HIP], px[:, P.R_HIP])
    sh_mid = B.mid(px[:, P.L_SHOULDER], px[:, P.R_SHOULDER])
    lean = B.lean_from_vertical(hip_mid, sh_mid, fwd)

    # Opposite arm (same side as support leg) abduction: angle hip-shoulder-elbow
    arm = B.angle(world[:, ss["hip"]], world[:, ss["shoulder"]], world[:, ss["elbow"]])
    # Head relative to the planted foot, so the forward run-up doesn't count as head movement
    head = px[:, P.NOSE] - _foot_point(px, sup)
    head_move = float(np.nanmax(np.linalg.norm(head[plant : impact + 1] - head[plant], axis=-1)) / trunk) if impact >= plant else 0.0

    values = {
        "backswing_knee_flexion": 180.0 - float(knee_k[backswing]),
        "support_knee_flexion": 180.0 - float(knee_s[impact]),
        "trunk_lean_at_impact": float(lean[impact]),
        "arm_balance": float(np.nanmax(arm[backswing : impact + 1])),
        "head_stability": head_move,
        "follow_through_extension": float(knee_k[follow]),
    }

    # Visibility-based confidence for the joints we rely on
    joints = [ks["hip"], ks["knee"], ks["ankle"], ss["hip"], ss["knee"], ss["ankle"], P.L_SHOULDER, P.R_SHOULDER]
    key_frames = sorted({backswing, plant, impact, follow})
    vis = float(np.mean(seq.visibility[np.ix_(key_frames, joints)]))
    confidence = round(vis * float(seq.detected.mean()), 2)

    specs = KICK_METRICS[drill]
    metrics, total, wsum = [], 0.0, 0.0
    for key, spec in specs.items():
        v = values[key]
        if not np.isfinite(v):
            continue
        score, status = metric_score(v, spec)
        total += score * spec["weight"]
        wsum += spec["weight"]
        metrics.append(
            {
                "key": key,
                "label": spec["label"],
                "value": round(v, 2 if spec["unit"].startswith("×") else 1),
                "unit": spec["unit"],
                "target": spec["target"],
                "score": round(score),
                "status": status,
                "feedback": spec[status] or spec["ok"],
                "drills": DRILLS.get(key, []) if status != "ok" else [],
            }
        )
    overall = round(total / wsum) if wsum else 0

    # Time series for charts (downsampled)
    step = max(1, seq.n // 150)
    series = {
        "t": [round(x, 3) for x in t[::step].tolist()],
        "kickingKnee": _r(knee_k[::step]),
        "supportKnee": _r(knee_s[::step]),
        "trunkLean": _r(lean[::step]),
        "kickingFootSpeed": _r(speeds[kick][::step]),
    }

    phases = {
        name: {"frame": seq.frame_indices[i], "time": round(float(t[i]), 3), "seqIndex": int(i)}
        for name, i in [("backswing", backswing), ("plant", plant), ("contact", impact), ("followThrough", follow)]
    }
    weakest = sorted([m for m in metrics if m["status"] != "ok"], key=lambda m: m["score"])
    return {
        "sport": "football",
        "drill": drill,
        "kickingFoot": kick,
        "overallScore": overall,
        "confidence": confidence,
        "peakFootSpeed": round(peak_speed, 1),
        "peakFootSpeedUnit": "trunk lengths/s (relative power; compare with your own clips)",
        "metrics": metrics,
        "phases": phases,
        "series": series,
        "summary": _summary(overall, weakest, kick),
        "framesAnalysed": seq.n,
        "playerDetectedRatio": round(float(seq.detected.mean()), 2),
        "method": "MediaPipe BlazePose landmarks -> phase detection -> heuristic coaching targets (v0)",
    }


def _r(a) -> list:
    return [None if not np.isfinite(x) else round(float(x), 1) for x in a]


def _summary(overall: int, weakest: list, foot: str) -> str:
    level = "excellent" if overall >= 85 else "good" if overall >= 70 else "developing" if overall >= 50 else "needs work"
    s = f"Technique score {overall}/100 ({level}), kicking with the {foot} foot."
    if weakest:
        s += " Focus next on: " + "; ".join(m["label"].lower() for m in weakest[:2]) + "."
    else:
        s += " All measured checkpoints are within the target ranges."
    return s
