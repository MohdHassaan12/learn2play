from types import SimpleNamespace

from app import coach


class FakeStream:
    def __init__(self, captured, stop_reason="end_turn"):
        self.captured, self.stop_reason = captured, stop_reason

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False

    def get_final_message(self):
        return SimpleNamespace(stop_reason=self.stop_reason, model="claude-opus-5-6", content=[SimpleNamespace(type="text", text="Do 3 x 15 wall kicks.")])


class FakeClient:
    def __init__(self, stop_reason="end_turn"):
        self.captured = {}
        stop = stop_reason
        cap = self.captured

        def stream(**kw):
            cap.update(kw)
            return FakeStream(cap, stop)

        self.beta = SimpleNamespace(messages=SimpleNamespace(stream=stream))


ATHLETE = {"name": "John", "videoAnalyses": [{"score": 62, "needsWork": [{"metric": "Body lean at contact"}]}]}
PASSAGES = [{"source": "Course: Elite Football", "text": "First touch drills"}]


def test_messages_alternate_and_carry_context():
    hist = [{"role": "assistant", "content": "hi"}, {"role": "user", "content": "a"}, {"role": "user", "content": "b"}, {"role": "assistant", "content": "c"}]
    msgs = coach.build_messages("How do I shoot lower?", hist, ATHLETE, PASSAGES)
    roles = [m["role"] for m in msgs]
    assert roles[0] == "user" and roles[-1] == "user"
    assert all(roles[i] != roles[i + 1] for i in range(len(roles) - 1))
    assert "<athlete_context>" in msgs[-1]["content"] and "Body lean" in msgs[-1]["content"]
    assert msgs[-1]["content"].endswith("How do I shoot lower?")


def test_ask_uses_model_fallbacks_and_returns_text():
    fc = FakeClient()
    out = coach.ask("plan?", [], ATHLETE, PASSAGES, client=fc)
    assert out["reply"] == "Do 3 x 15 wall kicks."
    assert out["sources"] == ["Course: Elite Football"]
    assert fc.captured["model"] == coach.MODEL
    assert fc.captured["fallbacks"] == "default"
    assert "server-side-fallback-2026-07-01" in fc.captured["betas"]


def test_refusal_is_handled():
    out = coach.ask("x", [], None, [], client=FakeClient(stop_reason="refusal"))
    assert "can't help" in out["reply"]


def test_offline_reply_uses_athlete_data():
    ath = {"videoAnalyses": [{"drill": "shot", "score": 62, "needsWork": [{"metric": "Body lean at contact", "value": 22, "target": [-15, 10]}]}], "courses": [], "practiceLast28Days": {"sessions": 3, "minutes": 90}}
    out = coach.offline_reply(ath, PASSAGES)
    assert "62/100" in out["reply"] and "body lean" in out["reply"] and out["model"] == "offline"
