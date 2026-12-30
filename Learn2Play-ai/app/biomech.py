"""Biomechanics helpers: gap filling, smoothing, joint angles, speeds."""
from __future__ import annotations

import numpy as np
from scipy.signal import savgol_filter

from . import pose as P


def fill_gaps(x: np.ndarray, max_gap: int = 6) -> np.ndarray:
    """Linearly interpolate NaN runs along axis 0 that are at most `max_gap` long."""
    x = x.copy()
    flat = x.reshape(len(x), -1)
    t = np.arange(len(x))
    for j in range(flat.shape[1]):
        col = flat[:, j]
        bad = ~np.isfinite(col)
        if not bad.any() or bad.all():
            continue
        filled = np.interp(t, t[~bad], col[~bad])
        # only fill short gaps
        run_start = None
        for i in range(len(col) + 1):
            is_bad = i < len(col) and bad[i]
            if is_bad and run_start is None:
                run_start = i
            elif not is_bad and run_start is not None:
                if i - run_start <= max_gap and run_start > 0 and i < len(col):
                    col[run_start:i] = filled[run_start:i]
                run_start = None
        flat[:, j] = col
    return flat.reshape(x.shape)


def smooth(x: np.ndarray, window: int = 7, order: int = 2) -> np.ndarray:
    """Savitzky-Golay smoothing along time, skipping columns with NaNs."""
    if len(x) < window:
        return x
    out = x.copy()
    flat = out.reshape(len(x), -1)
    for j in range(flat.shape[1]):
        col = flat[:, j]
        if np.isfinite(col).all():
            flat[:, j] = savgol_filter(col, window, order)
    return flat.reshape(x.shape)


def angle(a: np.ndarray, b: np.ndarray, c: np.ndarray) -> np.ndarray:
    """Angle ABC in degrees for arrays of points (..., 2|3)."""
    ba, bc = a - b, c - b
    cos = np.sum(ba * bc, axis=-1) / (np.linalg.norm(ba, axis=-1) * np.linalg.norm(bc, axis=-1) + 1e-9)
    return np.degrees(np.arccos(np.clip(cos, -1.0, 1.0)))


def to_pixels(img: np.ndarray, width: int, height: int) -> np.ndarray:
    """Normalised image coords -> pixel coords (keeps aspect ratio correct for 2D angles)."""
    out = img[..., :2].copy()
    out[..., 0] *= width
    out[..., 1] *= height
    return out


def mid(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    return (a + b) / 2.0


def trunk_length_px(px: np.ndarray) -> float:
    """Median shoulder-mid to hip-mid distance in pixels: the body scale used to normalise speeds."""
    sh = mid(px[:, P.L_SHOULDER], px[:, P.R_SHOULDER])
    hp = mid(px[:, P.L_HIP], px[:, P.R_HIP])
    d = np.linalg.norm(sh - hp, axis=-1)
    d = d[np.isfinite(d)]
    return float(np.median(d)) if len(d) else float("nan")


def speed(points: np.ndarray, times: np.ndarray) -> np.ndarray:
    """Speed (units/s) of a (T, D) trajectory, central differences."""
    if len(points) < 3:
        return np.zeros(len(points))
    v = np.gradient(points, times, axis=0)
    return np.linalg.norm(v, axis=-1)


def lean_from_vertical(hip: np.ndarray, shoulder: np.ndarray, forward_sign: float) -> np.ndarray:
    """Signed trunk angle from vertical in the image plane (degrees).

    Positive = leaning back (shoulders behind hips relative to the direction of the kick),
    negative = leaning forward over the ball. Image y points down.
    """
    v = shoulder - hip
    ang = np.degrees(np.arctan2(v[..., 0], -v[..., 1]))  # 0 = upright, +ve = shoulders to the right
    return -ang * forward_sign
