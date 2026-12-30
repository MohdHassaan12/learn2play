<h1 align="center">Learn2Play</h1>

<p align="center">
  <strong>An AI-assisted sports coaching platform: structured courses, mentor feedback, progress tracking,<br/>and computer-vision technique analysis from an ordinary phone video.</strong>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white">
  <img alt="Python" src="https://img.shields.io/badge/Python-FastAPI-009688?logo=fastapi&logoColor=white">
  <img alt="MediaPipe" src="https://img.shields.io/badge/CV-MediaPipe%20BlazePose-0097A7">
  <img alt="Claude" src="https://img.shields.io/badge/LLM-Claude-D97757">
  <img alt="License" src="https://img.shields.io/badge/license-ISC-blue">
</p>

<p align="center">
  <img src="docs/screenshots/ai-analysis.jpg" alt="AI video analysis report for a football shot" width="900">
</p>

---

## Table of contents

1. [Overview](#overview)
2. [Highlights](#highlights)
3. [Screenshots](#screenshots)
4. [System architecture](#system-architecture)
5. [The AI layer](#the-ai-layer)
6. [Validation results](#validation-results)
7. [Tech stack](#tech-stack)
8. [Repository structure](#repository-structure)
9. [Getting started](#getting-started)
10. [Configuration](#configuration)
11. [API reference](#api-reference)
12. [Testing](#testing)
13. [Roadmap](#roadmap)
14. [Limitations](#limitations)
15. [Security notes](#security-notes)
16. [Credits and license](#credits-and-license)

---

## Overview

Most amateur athletes practise alone and rarely get feedback on their technique. **Learn2Play** connects athletes with mentors through structured, sport-specific courses, and adds an AI layer that fills the gap between coaching sessions:

- An athlete uploads a short practice clip and gets a **technique report**: joint-angle measurements, a score for each metric, plain-language tips and drills.
- An **AI coach** answers questions and writes training plans, grounded in the athlete's own courses, progress, practice log and video analyses.
- A **recommender** suggests the next course and the drills that target the athlete's weakest metrics.

The platform currently covers six sports (football, cricket, tennis, table tennis, basketball and swimming). Full video analysis is implemented for **football shots and passes**. Cricket and tennis analysers are next.

## Highlights

| Area | What it does |
|---|---|
| **Computer vision** | MediaPipe BlazePose (33 landmarks) tracks the body in each frame. A biomechanics pipeline detects the kick phases (backswing, plant, contact, follow-through) and measures six technique metrics. |
| **Explainable scoring** | Each metric is compared with a target range. Every out-of-range value maps to a specific tip and drill, so the athlete sees *why* they got their score. Annotated key frames and joint-angle charts are included. |
| **LLM coach** | Claude, with retrieval (TF-IDF over courses, rules, roadmaps and technique guides) and the athlete's own data as context. If no API key is set, an offline mode answers from the athlete's data. |
| **Recommendations** | A hybrid recommender that combines content similarity, co-enrolment (Jaccard) and a Bayesian rating prior, and gives a reason for each suggestion. |
| **Mentor workflow** | Mentors see each athlete's progress, review AI-analysed videos, comment on them and send rated feedback. |
| **Learning platform** | Sports with rules and professional roadmaps, courses with modules, enrolment, wishlist, reviews, forum Q&A, lesson completion and a practice tracker with a weekly chart. |
| **Administration** | Live platform analytics, plus approval and suspension of players and mentors. |
| **Security** | bcrypt password hashing, JWT with role checks, OTP password reset (hashed, expiring, attempt-limited), passwords removed from every API response, and a shared internal key between the backend and the AI service. |

## Screenshots

> The screenshots use the seeded demo data. The analysis shown was produced from a synthetic test kick, not a real player.

| | |
|---|---|
| <img src="docs/screenshots/home.jpg" alt="Home page"> <p align="center"><sub>Home page</sub></p> | <img src="docs/screenshots/sport-roadmap.jpg" alt="Sport details page"> <p align="center"><sub>Sport page with key skills and roadmap</sub></p> |
| <img src="docs/screenshots/ai-analysis.jpg" alt="AI video analysis"> <p align="center"><sub>AI video analysis: score, metrics, tips and drills</sub></p> | <img src="docs/screenshots/ai-coach.jpg" alt="AI coach"> <p align="center"><sub>AI coach with personalised recommendations</sub></p> |
| <img src="docs/screenshots/student-progress.jpg" alt="Athlete progress"> <p align="center"><sub>Athlete progress, mentor feedback and practice tracker</sub></p> | <img src="docs/screenshots/mentor-progress.jpg" alt="Mentor view of athlete progress"> <p align="center"><sub>Mentor view of athlete progress</sub></p> |
| <img src="docs/screenshots/admin-dashboard.jpg" alt="Admin dashboard"> <p align="center"><sub>Admin analytics</sub></p> | |

## System architecture

```mermaid
flowchart LR
    U[Athlete / Mentor / Admin<br/>browser] -->|HTTPS| FE[React + Vite<br/>frontend]
    FE -->|REST + JWT| BE[Express API<br/>Node.js]
    BE <--> DB[(MongoDB)]
    BE -->|video upload,<br/>coach chat<br/>X-Internal-Key| AI[FastAPI AI service<br/>Python]
    AI -->|read-only context| DB
    AI --> MP[MediaPipe BlazePose<br/>+ OpenCV]
    AI --> LLM[Claude API]
```

- The **frontend** never talks to the AI service directly. All AI calls go through the Express API, which checks the user's role and access rights.
- Video analysis runs in the background: the API returns `202 Accepted` at once and the frontend polls until the report is ready.
- The **AI service** reads athlete context from MongoDB but does not write to it. The backend stores results.

## The AI layer

### Video technique analysis (football)

```mermaid
flowchart LR
    V[Phone video<br/>side-on, ≤ 20 s] --> P[Pose estimation<br/>33 landmarks per frame]
    P --> S[Gap filling and<br/>Savitzky-Golay smoothing]
    S --> E[Event detection<br/>kicking foot, plant,<br/>contact, follow-through]
    E --> M[Six technique metrics]
    M --> R[Score, tips, drills,<br/>key frames, angle charts]
```

1. **Pose estimation.** MediaPipe Pose Landmarker gives 2D image landmarks and metric 3D world landmarks for each frame.
2. **Signal processing.** Short tracking gaps are interpolated, and the signals are smoothed with a Savitzky-Golay filter (window about 0.12 s).
3. **Event detection.** The kicking foot is the one with the highest peak speed, normalised by trunk length so it does not depend on camera distance. Contact is the frame of peak foot speed. Backswing, plant and follow-through are found in windows around contact.
4. **Metrics.** Backswing knee flexion, standing-knee flexion at contact, trunk lean at contact (signed by kick direction, so mirrored clips agree), opposite-arm abduction, head movement relative to the planted foot, and follow-through knee extension.
5. **Scoring.** A metric scores 100 inside its target range and falls linearly to 0 at a tolerance. The overall score is a weighted mean.

Other sports currently get a pose-only summary. Method details, design choices and planned studies are in [`Learn2Play-ai/research/README.md`](Learn2Play-ai/research/README.md).

### AI coach

- Model: `claude-opus-5-6` by default (set `COACH_MODEL` to change it). It needs 30-day data retention on the Anthropic account.
- Context: the athlete's enrolments, progress, practice log and latest analyses, plus passages retrieved from course content and technique guides.
- Rate-limited per user (`COACH_MESSAGES_PER_HOUR`, default 30). Conversation history is kept in the browser.
- Without credentials, an offline mode summarises the athlete's data and the most relevant course material.

### Recommendations

A hybrid score of content similarity to the athlete's interests and enrolments, item-item co-enrolment, and a Bayesian-smoothed rating. Each suggestion comes with a short reason, and drills are chosen from the athlete's weakest metrics.

## Validation results

The measurement pipeline was checked on **synthetic kicks** with known ground truth: 200 random kicks per frame rate from a kinematic model, half left-footed and half mirrored, with varied contact times ([`research/eval_synthetic.py`](Learn2Play-ai/research/eval_synthetic.py)).

| Metric | Mean absolute error @ 30 fps | Mean absolute error @ 60 fps |
|---|---|---|
| Backswing knee flexion | 2.5° | 0.7° |
| Standing-knee flexion | 0.02° | 0.03° |
| Trunk lean at contact | 0.02° | 0.02° |
| Opposite-arm abduction | 1.2° | 1.2° |
| Contact time | 16 ms | 12 ms |
| Kicking-foot identification | 100% accuracy | 100% accuracy |

**What this shows:** the geometry, event detection and sign conventions are correct, and 60 fps recordings are measurably better.
**What it does not show yet:** how accurate pose estimation is on real players (occlusion, blur, camera angle), or whether the target ranges agree with expert coaches. Studies on the public [SoccerKicks](https://github.com/nayariml/SoccerKicks) dataset and on mentor-rated clips are planned (see [Roadmap](#roadmap)).

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite 5, Redux Toolkit, React Router, Bootstrap 5 and Bootstrap Icons (bundled), SASS, Axios |
| Backend | Node.js, Express 4, MongoDB with Mongoose 8, JWT, bcrypt, Multer, Nodemailer |
| AI service | Python, FastAPI, MediaPipe Tasks (BlazePose), OpenCV, NumPy, SciPy, scikit-learn, PyMongo, Anthropic Python SDK |
| Tooling | Docker Compose, pytest, Playwright (end-to-end checks) |

## Repository structure

```
learn2play/
├── Learn2Play-frontend/        React + Vite single-page app
│   └── src/
│       ├── views/              pages (home, sports, courses, forum, dashboards)
│       ├── components/ai/      analysis report and joint-angle chart
│       ├── config.js, api.js   API base URL and authenticated Axios client
│       └── ...
├── Learn2Play-backend/         Express REST API
│   ├── controller/             auth, courses, sports, progress, admin, AI
│   ├── models/                 Mongoose schemas
│   ├── middleware/             JWT auth, role checks, uploads
│   ├── services/               email, AI service client
│   ├── seed/, seedData.js      demo sports, courses, accounts and progress
│   └── routes/mainRoutes.js
├── Learn2Play-ai/              Python AI service
│   ├── app/
│   │   ├── pose.py             pose extraction (MediaPipe)
│   │   ├── biomech.py          smoothing, angles, speeds
│   │   ├── football.py         kick event detection and metrics
│   │   ├── references/         target ranges, tips and drills
│   │   ├── coach.py            Claude coach and offline fallback
│   │   ├── knowledge.py        retrieval over course content
│   │   ├── recommend.py        hybrid recommender
│   │   └── main.py             FastAPI endpoints
│   ├── research/               synthetic validation study and write-up
│   └── tests/
├── docs/screenshots/
└── docker-compose.yml          MongoDB + AI service + backend
```

## Getting started

### Prerequisites

- Node.js 20 or later
- Python 3.11 or later (developed and tested on 3.13)
- MongoDB, either local or [Atlas](https://www.mongodb.com/cloud/atlas), or Docker

### Option A: Docker Compose

```bash
git clone https://github.com/MohdHassaan12/learn2play.git
cd learn2play
docker compose up --build                       # MongoDB, AI service and backend
docker compose exec backend node seedData.js    # first run only: loads demo data

cd Learn2Play-frontend && npm install && npm run dev
```

> The Compose setup has not been tested end to end yet. If it fails, use Option B.

### Option B: run each service

**1. Backend** (http://localhost:8000)

```bash
cd Learn2Play-backend
npm install
cp .env.example .env        # set MONGO_URL, JWT_SECRET and AI_INTERNAL_KEY
npm run seed                # wipes and loads demo sports, courses, accounts and progress
npm start
```

**2. AI service** (http://localhost:8001)

```bash
cd Learn2Play-ai
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # same MONGO_URL and AI_INTERNAL_KEY as the backend
ant auth login              # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
set -a && source .env && set +a
uvicorn app.main:app --port 8001
```

The pose model (about 9 MB) downloads on first use.

**3. Frontend** (http://localhost:5173)

```bash
cd Learn2Play-frontend
npm install
cp .env.sample .env         # VITE_API_URL_REMOTE=http://localhost:8000
npm run dev
```

### Demo accounts

All seeded accounts use the password `password123`.

| Role | Email |
|---|---|
| Athlete | student@learn2play.com |
| Mentor | coach.alex@learn2play.com |
| Mentor | coach.rahul@learn2play.com |
| Admin | admin@learn2play.com |

### Recording a clip for analysis

Film side-on with the whole body in frame, one kick per clip, up to 20 seconds. Slow-motion (60 fps) gives the best results.

## Configuration

**Backend (`Learn2Play-backend/.env`)**

| Variable | Purpose | Default |
|---|---|---|
| `MONGO_URL` | MongoDB connection string | — |
| `JWT_SECRET` | Secret for signing tokens | — |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Email delivery. If empty, emails (including reset codes) are printed to the console. | empty |
| `REQUIRE_MENTOR_APPROVAL` | Mentors need admin approval before they can log in | `true` |
| `REQUIRE_PLAYER_APPROVAL` | Players need admin approval before they can log in | `false` |
| `ADMIN_SIGNUP_KEY` | Enables admin sign-up over the API | disabled |
| `AI_SERVICE_URL` | Address of the AI service | `http://localhost:8001` |
| `AI_INTERNAL_KEY` | Shared secret between backend and AI service | — |
| `MAX_VIDEO_MB` | Upload size limit | `80` |
| `COACH_MESSAGES_PER_HOUR` | Coach rate limit per user | `30` |

**AI service (`Learn2Play-ai/.env`)**

| Variable | Purpose | Default |
|---|---|---|
| `MONGO_URL` | MongoDB connection string (read-only use) | — |
| `AI_INTERNAL_KEY` | Must match the backend | — |
| `ANTHROPIC_API_KEY` | Claude credentials (or use `ant auth login`) | empty: offline coach |
| `COACH_MODEL` | Claude model for the coach | `claude-opus-5-6` |
| `MAX_UPLOAD_MB` | Upload size limit | `80` |

## API reference

All endpoints are served by the Express backend. Authenticated endpoints expect `Authorization: Bearer <token>`.

<details>
<summary><strong>Authentication and accounts</strong></summary>

| Method | Path | Description |
|---|---|---|
| POST | `/user-Register`, `/user-Login` | Player or mentor sign-up and login |
| POST | `/register`, `/login` | Admin sign-up (needs `ADMIN_SIGNUP_KEY`) and login |
| POST | `/auth/forgot-password` | Email a 6-digit reset code |
| POST | `/auth/reset-password` | Reset the password with the code |
| POST | `/view-student-details`, `/view-teacher-details`, `/view-admin-details` | Profile details |
| POST | `/update-teacher-details` | Update a mentor profile |

</details>

<details>
<summary><strong>Sports, courses and community</strong></summary>

| Method | Path | Description |
|---|---|---|
| GET | `/sports`, `/sports/:slug` | Sports with rules, key skills, roadmap, courses and mentors |
| GET | `/view-courses`, `/courses/:courseId` | Course catalogue (search and filter) and course details |
| POST | `/add-course` | Create a course (mentor) |
| POST | `/add-enrolled`, `/view-enrolled-by-studentID` | Enrolment |
| POST | `/add-wishlist`, `/view-wishlist` | Wishlist (toggle) |
| POST | `/add-review`, `/view-Review-courseId`, `/edit-review-studentId`, `/delete-review-studentId` | Reviews |
| POST | `/add-question`, `/view-Forum-QuestionList`, `/add-forum-answer`, ... | Forum questions and answers |

</details>

<details>
<summary><strong>Progress and mentoring</strong></summary>

| Method | Path | Description |
|---|---|---|
| GET | `/progress` | The athlete's progress in each course |
| POST | `/progress/:courseId/modules/:moduleId` | Mark a module complete or not complete |
| GET, POST, DELETE | `/practice-logs`, `/practice-logs/:id` | Practice log with an 8-week summary |
| GET | `/teacher/students-progress` | Progress of the mentor's athletes |
| POST | `/teacher/feedback` | Send rated feedback to an athlete |

</details>

<details>
<summary><strong>AI</strong></summary>

| Method | Path | Description |
|---|---|---|
| GET | `/ai/health` | AI service status |
| POST | `/ai/analyses` | Upload a video; returns `202` and analyses in the background |
| GET | `/ai/analyses`, `/ai/analyses/:id` | List or fetch analyses |
| DELETE | `/ai/analyses/:id` | Delete an analysis |
| POST | `/ai/analyses/:id/comments` | Mentor comment on an analysis |
| GET | `/teacher/analyses` | Analyses of the mentor's athletes |
| POST | `/ai/coach` | Chat with the AI coach |
| GET | `/ai/recommendations` | Personalised courses and drills |

</details>

<details>
<summary><strong>Administration</strong></summary>

| Method | Path | Description |
|---|---|---|
| GET | `/admin/stats` | Platform analytics |
| GET | `/admin/accounts` | List players or mentors |
| PATCH | `/admin/accounts/:kind/:id` | Approve, suspend or restore an account |

</details>

## Testing

```bash
# AI service: unit tests (the recommender test needs a seeded MongoDB)
cd Learn2Play-ai && pytest -q

# AI service: synthetic validation study (writes research/synthetic_results.json)
python -m research.eval_synthetic

# Frontend: production build check
cd Learn2Play-frontend && npm run build
```

The AI service has 14 unit tests covering kick detection and metrics, the coach (with the Claude API mocked) and the recommender. The athlete, mentor and admin flows were also checked end to end in a browser with Playwright.

## Roadmap

- [x] Working core platform: authentication, roles, approvals, courses, sports, progress, practice tracking, mentor feedback, admin analytics
- [x] Football video analysis, AI coach and recommendations
- [x] Synthetic validation of the measurement pipeline
- [ ] Validation on real video (SoccerKicks dataset) and agreement with mentor ratings
- [ ] Learned temporal model (1D-CNN or GRU) compared against the rule-based v0, exported to ONNX
- [ ] Cricket (batting drive, bowling action) and tennis (serve, forehand) analysers
- [ ] Live mentor-athlete chat (Socket.IO)
- [ ] Paid courses with Stripe (test mode)
- [ ] Content moderation for the forum and reviews
- [ ] Deployment

## Limitations

- One camera is assumed: side-on, whole body visible, one kick per clip.
- The ball is not tracked yet, so contact is inferred from foot speed.
- The target ranges come from general coaching guidance and are not validated norms. The app labels scores as automated estimates, not expert judgement.
- Full analysis is available for football only.

## Security notes

- Never commit `.env` files. Use the provided `.env.example` files as templates.
- Credentials that were once hard-coded in early versions of this repository have been removed from the code. They remain in the git history, so they should be revoked by their owners.

## Credits and license

Designed and developed by **Md Hassan** and contributors.

The football analysis builds on [MediaPipe Pose Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker). Planned studies use the [SoccerKicks](https://github.com/nayariml/SoccerKicks) dataset and the [3DSP / AutoSoccerPose](https://arxiv.org/abs/2405.12070) work by Yeung, Ide and Fujii (2024).

Licensed under the ISC License.
