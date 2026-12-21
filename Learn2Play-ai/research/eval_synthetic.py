"""Measurement-validity check on synthetic kicks with known ground truth.

Samples random kick parameters, renders pose sequences with app.synthetic, runs the
analyser and reports the error between measured and true values, at 30 and 60 fps.
This checks the geometry and phase-detection code only. It says nothing about how
well MediaPipe tracks a real player; that needs labelled real clips (see README).

Run: python -m research.eval_synthetic  (from Learn2Play-ai/)
"""
from __future__ import annotations

import json

import numpy as np

from app.football import analyze_kick
from app.synthetic import make_kick

PARAMS = {
    "backswing_knee_flexion": (50, 130),
    "support_knee_flexion": (5, 45),
    "trunk_lean_back": (-15, 25),
    "arm_abduction": (20, 100),
}
MEASURED = {
    "backswing_knee_flexion": "backswing_knee_flexion",
    "support_knee_flexion": "support_knee_flexion",
    "trunk_lean_back": "trunk_lean_at_impact",
    "arm_abduction": "arm_balance",
}


def run(n: int = 200, seed: int = 0) -> dict:
    rng = np.random.default_rng(seed)
    report = {}
    for fps in (30, 60):
        errs = {k: [] for k in PARAMS}
        contact_err, foot_ok = [], 0
        for _ in range(n):
            truth = {k: float(rng.uniform(*v)) for k, v in PARAMS.items()}
            foot = "left" if rng.random() < 0.5 else "right"
            kick_time = float(rng.uniform(0.9, 1.5))
            seq = make_kick(fps=fps, kicking_foot=foot, kick_time=kick_time, **truth)
            if rng.random() < 0.5:  # mirror half the clips (kick right-to-left)
                seq.image[..., 0] = 1 - seq.image[..., 0]
                seq.world[..., 0] = -seq.world[..., 0]
            r = analyze_kick(seq, "shot")
            got = {m["key"]: m["value"] for m in r["metrics"]}
            for k in PARAMS:
                errs[k].append(got[MEASURED[k]] - truth[k])
            contact_err.append(abs(r["phases"]["contact"]["time"] - kick_time))
            foot_ok += r["kickingFoot"] == foot
        report[f"{fps}fps"] = {
            **{k: {"MAE": round(float(np.mean(np.abs(e))), 2), "bias": round(float(np.mean(e)), 2), "p95_abs": round(float(np.percentile(np.abs(e), 95)), 2)} for k, e in errs.items()},
            "contact_time_MAE_s": round(float(np.mean(contact_err)), 3),
            "kicking_foot_accuracy": round(foot_ok / n, 3),
            "n": n,
        }
    return report


if __name__ == "__main__":
    print(json.dumps(run(), indent=2))
