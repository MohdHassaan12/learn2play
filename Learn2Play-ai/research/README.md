# Learn2Play AI: research notes

## 1. Problem
Amateur athletes practise alone and rarely get technique feedback. We estimate football kick technique from a single phone video, without markers or special hardware, and turn the result into specific, explainable coaching.

## 2. Method (v0, implemented)
1. **Pose estimation.** MediaPipe Pose Landmarker (BlazePose, 33 landmarks) gives normalised 2D image landmarks and metric 3D world landmarks per frame (`app/pose.py`).
2. **Signal processing.** Short tracking gaps (≤ 6 frames) are linearly interpolated. Savitzky-Golay smoothing uses a window of about 0.12 s (`app/biomech.py`).
3. **Event detection** (`app/football.py`):
   - the kicking foot is the foot with the highest peak speed, normalised by trunk length so it doesn't depend on camera distance;
   - contact is the frame of peak kicking-foot speed;
   - backswing is the maximum knee flexion in the 0.6 s before contact;
   - plant is the moment the support foot comes to rest;
   - follow-through is the maximum knee extension in the 0.35 s after contact.
4. **Technique metrics.**
   - From 3D world landmarks: backswing knee flexion, standing-knee flexion at contact, and opposite-arm abduction.
   - From the image plane: trunk lean at contact, signed by kick direction so mirrored clips agree.
   - Head displacement relative to the planted foot, and follow-through knee extension.
5. **Scoring.** Each metric is compared with a target range. The score is 100 inside the range and falls linearly to 0 at a tolerance. The overall score is a weighted mean. Every out-of-range metric maps to a plain-language tip and drills, which keeps the feedback explainable.
6. **Coaching LLM.** Claude, grounded with retrieval (TF-IDF over the platform's courses, rules, roadmaps and technique guides) and the athlete's own data: progress, practice log and analysis results (`app/coach.py`).
7. **Recommendation.** A hybrid of content similarity, item-item co-enrolment (Jaccard) and a Bayesian-smoothed rating prior, with a reason given for each item (`app/recommend.py`).

## 3. Validation so far: measurement validity on synthetic kicks
`research/eval_synthetic.py` generates 200 random kicks per frame rate from a kinematic model with known joint angles. Half are left-footed and half are mirrored, and contact times vary. It then measures the error of each metric. Results (`synthetic_results.json`):

| Metric | MAE @30 fps | MAE @60 fps |
|---|---|---|
| Backswing knee flexion | 2.5° (bias −2.5°) | 0.7° |
| Standing-knee flexion | 0.02° | 0.03° |
| Trunk lean at contact | 0.02° | 0.02° |
| Opposite-arm abduction | 1.2° | 1.2° |
| Contact time | 16 ms | 12 ms |
| Kicking-foot identification | 100% | 100% |

**What this shows:** the geometry, event detection and sign conventions are correct. Smoothing slightly underestimates peak knee flexion at 30 fps, which is why we recommend 60 fps.
**What it does not show:** how accurate MediaPipe is on real players (occlusion, motion blur, camera angle), or whether the target ranges match expert judgement. The next two studies address those questions.

## 4. Next studies (planned)
- **Real-video pose accuracy.** Use [SoccerKicks](https://github.com/nayariml/SoccerKicks), a CC0 dataset of 38 penalty and free-kick videos with OpenPose/AlphaPose 2D and HMMR 3D outputs. Compare our phase timings and joint angles with the dataset's own 2D/3D estimates.
- **Learned shot model (deep learning).** The [3DSP dataset and AutoSoccerPose](https://arxiv.org/abs/2405.12070) (Yeung, Ide and Fujii, 2024) provide shot posture sequences from broadcast video. The plan:
  1. Train a small temporal model (1D-CNN or GRU) on our landmark features to predict shot phase and outcome-related posture.
  2. Compare it with the heuristic v0 using cross-validated accuracy and F1.
  3. Export it to ONNX so it runs on CPU.
- **Agreement with coaches.** Collect around 50 amateur clips rated by mentors on the platform. Report Spearman correlation between our score and coach ratings, then re-fit the target ranges and weights on that data.
- **Extend to cricket** (batting drive, bowling action) **and tennis** (serve, forehand) with the same pipeline and sport-specific metrics.

## 5. Limitations
- A single camera is assumed: side-on, whole body visible, one kick per clip.
- The ball is not tracked yet, so contact is inferred from foot speed and metrics about ball position (such as plant-foot distance to the ball) are missing.
- The v0 target ranges come from general coaching guidance and are not validated norms. The UI labels the scores as automated estimates.
