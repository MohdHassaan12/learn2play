"""Synthetic side-view kick generator with known ground truth.

Used by the tests to check that phase detection and every metric recover the
angles that were put in. It is a 2D kinematic stick model, not a physics sim.
"""
from __future__ import annotations

import numpy as np

from . import pose as P


def _limb(origin, angle_deg, length):
    a = np.radians(angle_deg)
    # angle measured from straight down, positive = forward (+x)
    return origin + length * np.array([np.sin(a), np.cos(a)])


def make_kick(
    fps: float = 30.0,
    seconds: float = 2.0,
    backswing_knee_flexion: float = 110.0,
    support_knee_flexion: float = 25.0,
    trunk_lean_back: float = 5.0,
    follow_through_knee: float = 165.0,
    arm_abduction: float = 60.0,
    kick_time: float = 1.2,
    kicking_foot: str = "right",
    width: int = 1280,
    height: int = 720,
) -> P.PoseSequence:
    n = int(fps * seconds)
    t = np.arange(n) / fps
    thigh, shin, trunk_len, upper_arm = 0.45, 0.45, 0.55, 0.3
    world = np.zeros((n, 33, 3))
    for i, ti in enumerate(t):
        plant_time = kick_time - 0.25
        hip = np.array([0.4 * min(ti, plant_time), 0.0])  # approach, then plant and strike; metres, y down
        dt = ti - kick_time
        # kicking thigh: swings back then forward fast around contact
        thigh_ang = -35 * np.exp(-((dt + 0.15) / 0.12) ** 2) + 70 * (1 / (1 + np.exp(-dt / 0.03))) - 0
        # kicking knee flexion: peaks at backswing, extends through contact
        flex = backswing_knee_flexion * np.exp(-((dt + 0.12) / 0.1) ** 2)
        flex = max(flex, (180 - follow_through_knee) if dt > 0.05 else flex)
        k_knee = _limb(hip, thigh_ang, thigh)
        k_ank = _limb(k_knee, thigh_ang - flex, shin)
        # support leg: planted, slight bend
        s_knee_ang = support_knee_flexion
        s_knee = _limb(hip, 10, thigh)
        s_ank = _limb(s_knee, 10 - s_knee_ang, shin)
        lean = np.radians(trunk_lean_back)
        sh = hip + trunk_len * np.array([-np.sin(lean), -np.cos(lean)])
        head = sh + 0.25 * np.array([-np.sin(lean), -np.cos(lean)])
        kk, kk_side = (P.R_KNEE, "R") if kicking_foot == "right" else (P.L_KNEE, "L")
        sides = {"k": (P.R_HIP, P.R_KNEE, P.R_ANKLE, P.R_FOOT, P.R_HEEL, P.R_SHOULDER, P.R_ELBOW),
                 "s": (P.L_HIP, P.L_KNEE, P.L_ANKLE, P.L_FOOT, P.L_HEEL, P.L_SHOULDER, P.L_ELBOW)}
        if kicking_foot == "left":
            sides = {"k": sides["s"], "s": sides["k"]}
        for key, knee, ank in (("k", k_knee, k_ank), ("s", s_knee, s_ank)):
            h_i, k_i, a_i, f_i, he_i, sh_i, el_i = sides[key]
            world[i, h_i, :2] = hip
            world[i, k_i, :2] = knee
            world[i, a_i, :2] = ank
            world[i, f_i, :2] = ank + np.array([0.15, 0.03])
            world[i, he_i, :2] = ank + np.array([-0.05, 0.03])
            world[i, sh_i, :2] = sh
        # arms: support-side arm abducted (rotated in the depth axis so it shows in 3D)
        s_sh, s_el = sides["s"][5], sides["s"][6]
        k_sh, k_el = sides["k"][5], sides["k"][6]
        ab = np.radians(arm_abduction)
        world[i, s_el] = world[i, s_sh] + upper_arm * np.array([0.0, np.cos(ab), np.sin(ab)])
        world[i, k_el] = world[i, k_sh] + np.array([0.0, upper_arm, 0.0])
        world[i, P.NOSE, :2] = head
        for j in (P.L_WRIST, P.R_WRIST):
            world[i, j] = world[i, P.L_ELBOW if j == P.L_WRIST else P.R_ELBOW] + np.array([0, 0.25, 0])
        for j in range(1, 11):
            world[i, j] = world[i, P.NOSE]
    # project to image: metres -> normalised, person ~ 60% of frame height
    scale = 0.6 * height / 1.9
    img = np.zeros_like(world)
    img[..., 0] = (world[..., 0] * scale + 0.3 * width) / width
    img[..., 1] = (world[..., 1] * scale + 0.45 * height) / height
    return P.PoseSequence(
        fps=fps, width=width, height=height, frame_indices=list(range(n)),
        image=img, world=world, visibility=np.ones((n, 33)) * 0.95, detected=np.ones(n, dtype=bool),
    )
