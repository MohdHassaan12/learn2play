"""Pose extraction from video with MediaPipe Pose Landmarker (BlazePose, 33 landmarks).

Returns per-frame 2D image landmarks (normalised to [0, 1]) and 3D world landmarks
(metres, hip-centred), plus visibility, sampled at up to `target_fps`.
"""
from __future__ import annotations

import os
from dataclasses import dataclass, field

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks.python import vision

MODEL_PATH = os.environ.get(
    "POSE_MODEL_PATH",
    os.path.join(os.path.dirname(__file__), "..", "models", "pose_landmarker_full.task"),
)

# BlazePose landmark indices used by the analysis
NOSE = 0
L_SHOULDER, R_SHOULDER = 11, 12
L_ELBOW, R_ELBOW = 13, 14
L_WRIST, R_WRIST = 15, 16
L_HIP, R_HIP = 23, 24
L_KNEE, R_KNEE = 25, 26
L_ANKLE, R_ANKLE = 27, 28
L_HEEL, R_HEEL = 29, 30
L_FOOT, R_FOOT = 31, 32

MODEL_URL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task"


def ensure_model() -> str:
    """Download the pose model on first use (about 9 MB)."""
    if not os.path.exists(MODEL_PATH):
        import urllib.request

        os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
        urllib.request.urlretrieve(MODEL_URL, MODEL_PATH + ".part")
        os.replace(MODEL_PATH + ".part", MODEL_PATH)
    return MODEL_PATH


CONNECTIONS = [(c.start, c.end) for c in vision.PoseLandmarksConnections.POSE_LANDMARKS]


@dataclass
class PoseSequence:
    fps: float
    width: int
    height: int
    frame_indices: list[int] = field(default_factory=list)
    image: np.ndarray | None = None  # (T, 33, 3) x, y in [0,1], z relative depth
    world: np.ndarray | None = None  # (T, 33, 3) metres
    visibility: np.ndarray | None = None  # (T, 33)
    detected: np.ndarray | None = None  # (T,) bool

    @property
    def n(self) -> int:
        return 0 if self.image is None else len(self.image)

    @property
    def times(self) -> np.ndarray:
        return np.array(self.frame_indices, dtype=float) / self.fps


class VideoTooLong(ValueError):
    pass


def extract_pose(video_path: str, target_fps: float = 30.0, max_seconds: float = 20.0) -> PoseSequence:
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError("Could not open the video file")
    src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    if total and total / src_fps > max_seconds + 0.5:
        cap.release()
        raise VideoTooLong(f"Video is {total / src_fps:.1f}s long; please trim it to {max_seconds:.0f}s around the action")
    step = max(1, round(src_fps / target_fps))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    options = vision.PoseLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=ensure_model()),
        running_mode=vision.RunningMode.VIDEO,
        num_poses=1,
        min_pose_detection_confidence=0.5,
        min_tracking_confidence=0.5,
    )
    frames, img, wld, vis, det = [], [], [], [], []
    with vision.PoseLandmarker.create_from_options(options) as landmarker:
        idx = 0
        while True:
            ok, bgr = cap.read()
            if not ok:
                break
            if idx % step == 0:
                rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
                image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
                res = landmarker.detect_for_video(image, int(idx * 1000 / src_fps))
                frames.append(idx)
                if res.pose_landmarks:
                    lm = res.pose_landmarks[0]
                    wl = res.pose_world_landmarks[0]
                    img.append([[p.x, p.y, p.z] for p in lm])
                    wld.append([[p.x, p.y, p.z] for p in wl])
                    vis.append([p.visibility or 0.0 for p in lm])
                    det.append(True)
                else:
                    img.append(np.full((33, 3), np.nan))
                    wld.append(np.full((33, 3), np.nan))
                    vis.append(np.zeros(33))
                    det.append(False)
            idx += 1
            if idx / src_fps > max_seconds + 0.5:
                break
    cap.release()
    return PoseSequence(
        fps=src_fps,
        width=width,
        height=height,
        frame_indices=frames,
        image=np.asarray(img, dtype=float),
        world=np.asarray(wld, dtype=float),
        visibility=np.asarray(vis, dtype=float),
        detected=np.asarray(det, dtype=bool),
    )


def read_frame(video_path: str, frame_index: int) -> np.ndarray | None:
    cap = cv2.VideoCapture(video_path)
    cap.set(cv2.CAP_PROP_POS_FRAMES, frame_index)
    ok, bgr = cap.read()
    cap.release()
    return bgr if ok else None


def draw_skeleton(bgr: np.ndarray, landmarks: np.ndarray, highlight: set[int] | None = None) -> np.ndarray:
    """Draw the pose skeleton on a frame. `landmarks` is (33, 3) normalised image coords."""
    out = bgr.copy()
    h, w = out.shape[:2]
    pts = [(int(x * w), int(y * h)) if np.isfinite(x) else None for x, y, _ in landmarks]
    thick = max(2, w // 320)
    for a, b in CONNECTIONS:
        if pts[a] and pts[b] and a > 10 and b > 10:
            color = (0, 200, 255) if highlight and (a in highlight or b in highlight) else (255, 255, 255)
            cv2.line(out, pts[a], pts[b], color, thick, cv2.LINE_AA)
    for i, p in enumerate(pts):
        if p and i > 10:
            cv2.circle(out, p, thick + 2, (0, 180, 120), -1, cv2.LINE_AA)
    return out
