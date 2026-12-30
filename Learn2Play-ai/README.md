# Learn2Play AI service

A Python (FastAPI) service that gives Learn2Play its AI features:

- **Video technique analysis.** Computer vision with MediaPipe BlazePose turns a phone video of a football kick into a technique score, metric-by-metric feedback with drills, annotated key frames and joint-angle charts.
- **AI coach.** Claude answers questions and writes training plans, grounded in the athlete's courses, progress, practice log and video analyses, plus retrieved course content.
- **Recommendations.** A hybrid recommender (content, co-enrolment and ratings) suggests courses, plus drills for the athlete's weakest metrics.

Research notes and validation results are in [research/README.md](research/README.md).

## Run locally
```bash
cd Learn2Play-ai
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # set MONGO_URL and AI_INTERNAL_KEY (same key as the backend)
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
set -a && source .env && set +a
uvicorn app.main:app --port 8001
```
The pose model (about 9 MB) downloads on first use. Without Claude credentials, the coach answers in an offline mode built from the athlete's data.

The coach uses `claude-opus-5-6` by default, which needs 30-day data retention on your Anthropic account. Set `COACH_MODEL` to change it.

## Tests
```bash
pytest -q                          # unit tests (the recommender test needs seeded MongoDB)
python -m research.eval_synthetic  # synthetic validation study
```
