"""Coaching target ranges for football kicks (heuristic v0).

These ranges are starting values written from general coaching guidance for
side-on video of an amateur player. They are NOT validated norms. The research
track (see research/README.md) is to calibrate them against labelled clips from a
public dataset and against coach ratings. Angles are in degrees.

Each metric: target [lo, hi]; `tolerance` = how far outside the range the score
falls to 0; `weight` in the overall score; tips for below / above / in range.
"""

KICK_METRICS = {
    "shot": {
        "backswing_knee_flexion": {
            "label": "Backswing knee bend",
            "unit": "°",
            "target": [90, 130],
            "tolerance": 35,
            "weight": 1.0,
            "low": "Your kicking leg stays quite straight on the backswing. Bend the knee more (heel towards your backside) to load the leg like a spring.",
            "high": "Very deep knee bend. That is fine for power, but make sure you can still swing through quickly and on time.",
            "ok": "Good knee bend on the backswing: the leg is loaded for a powerful swing.",
        },
        "support_knee_flexion": {
            "label": "Standing-leg knee bend at contact",
            "unit": "°",
            "target": [15, 40],
            "tolerance": 20,
            "weight": 1.0,
            "low": "Your standing leg is locked straight at contact. Soften the knee slightly for balance and a stable base.",
            "high": "Your standing leg collapses a lot at contact. Keep it firmer to transfer power and stay balanced.",
            "ok": "Standing leg is slightly bent at contact: a stable base.",
        },
        "trunk_lean_at_impact": {
            "label": "Body lean at contact (+ back / − forward)",
            "unit": "°",
            "target": [-15, 10],
            "tolerance": 15,
            "weight": 1.5,
            "low": "You lean far forward at contact. Stay a little more upright so you don't lose balance or scuff the ball.",
            "high": "You lean back at contact, which usually sends the shot high. Get your chest over the ball to keep it low.",
            "ok": "Good body position over the ball at contact.",
        },
        "arm_balance": {
            "label": "Opposite arm out for balance",
            "unit": "°",
            "target": [30, 100],
            "tolerance": 25,
            "weight": 0.5,
            "low": "Your opposite arm stays close to your body. Swing it out to the side to balance the kick.",
            "high": "Your opposite arm goes very high. A wide, side-on arm is enough for balance.",
            "ok": "Opposite arm is out for balance.",
        },
        "head_stability": {
            "label": "Head movement from plant to contact",
            "unit": "× trunk",
            "target": [0.0, 0.35],
            "tolerance": 0.4,
            "weight": 1.0,
            "low": "",
            "high": "Your head moves a lot between planting and contact. Keep your head still and eyes on the ball through the strike.",
            "ok": "Head stays steady through the strike.",
        },
        "follow_through_extension": {
            "label": "Kicking-knee extension after contact",
            "unit": "°",
            "target": [150, 180],
            "tolerance": 30,
            "weight": 1.0,
            "low": "Your follow-through is cut short. Let the kicking leg extend fully and carry through towards the target.",
            "high": "",
            "ok": "Full follow-through after contact.",
        },
    },
    "pass": {
        "backswing_knee_flexion": {
            "label": "Backswing knee bend",
            "unit": "°",
            "target": [45, 100],
            "tolerance": 30,
            "weight": 0.7,
            "low": "Very little backswing. Even for a short pass, a small knee bend gives you control of the pace.",
            "high": "Big backswing for a pass. A shorter, compact swing is usually more accurate.",
            "ok": "Compact, controlled backswing.",
        },
        "support_knee_flexion": {
            "label": "Standing-leg knee bend at contact",
            "unit": "°",
            "target": [15, 45],
            "tolerance": 20,
            "weight": 1.0,
            "low": "Standing leg is locked straight. Bend it slightly so you are balanced over the ball.",
            "high": "Standing leg bends a lot. Stay a bit taller and firmer for a clean pass.",
            "ok": "Balanced, slightly bent standing leg.",
        },
        "trunk_lean_at_impact": {
            "label": "Body lean at contact (+ back / − forward)",
            "unit": "°",
            "target": [-15, 8],
            "tolerance": 15,
            "weight": 1.5,
            "low": "You lean far forward. Stay a little more upright to keep your balance.",
            "high": "You lean back as you pass, which lifts the ball. Keep your body over the ball for a ground pass.",
            "ok": "Body over the ball: good for keeping the pass on the ground.",
        },
        "arm_balance": {
            "label": "Opposite arm out for balance",
            "unit": "°",
            "target": [20, 90],
            "tolerance": 25,
            "weight": 0.5,
            "low": "Use your arms for balance. Open the opposite arm out to the side.",
            "high": "Arm goes very high. A relaxed side-on arm is enough.",
            "ok": "Arms used well for balance.",
        },
        "head_stability": {
            "label": "Head movement from plant to contact",
            "unit": "× trunk",
            "target": [0.0, 0.35],
            "tolerance": 0.4,
            "weight": 1.0,
            "low": "",
            "high": "Your head moves a lot as you pass. Keep it still and look at the ball at contact.",
            "ok": "Head steady through the pass.",
        },
        "follow_through_extension": {
            "label": "Kicking-knee extension after contact",
            "unit": "°",
            "target": [140, 180],
            "tolerance": 30,
            "weight": 0.8,
            "low": "Follow through towards your target instead of stopping the leg at the ball.",
            "high": "",
            "ok": "Follow-through towards the target.",
        },
    },
}

# Drills suggested when a metric is out of range (used by recommendations and the coach)
DRILLS = {
    "backswing_knee_flexion": ["Wall kicks focusing on a high heel backswing (3 x 15 each foot)", "Slow-motion shadow kicks, pausing at the top of the backswing"],
    "support_knee_flexion": ["Single-leg balance holds with a soft knee (3 x 30 s each leg)", "Plant-and-hold drill: plant beside a stationary ball and freeze for 2 s"],
    "trunk_lean_at_impact": ["Chest-over-the-ball strikes into a low target (cones 30 cm high)", "Knee-over-ball passing against a wall, keeping shots below knee height"],
    "arm_balance": ["Shadow kicks with exaggerated opposite-arm swing", "Balance board passing"],
    "head_stability": ["Eyes-on-ball drill: name a number written on the ball after each strike", "Strikes with a partner calling out a colour at contact"],
    "follow_through_extension": ["Kick-and-land drill: land on the kicking foot after the strike", "Follow-through to a target cone 1 m past the ball"],
}
