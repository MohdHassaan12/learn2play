"""Annotated key frames (skeleton overlay) as small base64 JPEGs."""
from __future__ import annotations

import base64

import cv2
import numpy as np

from . import pose as P
from .football import SIDES


def keyframes(video_path: str, seq: P.PoseSequence, result: dict, width: int = 480) -> list[dict]:
    kick = SIDES[result["kickingFoot"]]
    highlight = {kick["hip"], kick["knee"], kick["ankle"], kick["foot"]}
    labels = {"backswing": "Backswing", "plant": "Plant", "contact": "Contact", "followThrough": "Follow-through"}
    out = []
    for key, label in labels.items():
        ph = result["phases"][key]
        frame = P.read_frame(video_path, ph["frame"])
        if frame is None:
            continue
        drawn = P.draw_skeleton(frame, seq.image[ph["seqIndex"]], highlight)
        h, w = drawn.shape[:2]
        drawn = cv2.resize(drawn, (width, int(h * width / w)))
        cv2.rectangle(drawn, (0, 0), (width, 28), (0, 0, 0), -1)
        cv2.putText(drawn, f"{label}  t={ph['time']:.2f}s", (8, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 1, cv2.LINE_AA)
        ok, buf = cv2.imencode(".jpg", drawn, [cv2.IMWRITE_JPEG_QUALITY, 80])
        if ok:
            out.append({"phase": key, "label": label, "time": ph["time"], "image": "data:image/jpeg;base64," + base64.b64encode(buf).decode()})
    return out


def pose_only_summary(seq: P.PoseSequence) -> dict:
    """For sports without a dedicated analyser yet: report pose coverage only."""
    return {
        "framesAnalysed": seq.n,
        "playerDetectedRatio": round(float(np.mean(seq.detected)), 2) if seq.n else 0.0,
    }
