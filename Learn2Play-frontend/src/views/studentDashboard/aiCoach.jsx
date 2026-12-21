import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../../api";

const STORE = "l2p-coach-history";
const STARTERS = ["How do I keep my shots low?", "Make me a 1-week football training plan", "What should I practise next based on my progress?"];

// Chat with the AI coach. History stays in this browser.
const AiCoach = () => {
  const [msgs, setMsgs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORE)) || [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [recs, setRecs] = useState(null);
  const end = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(msgs.slice(-30)));
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs]);

  useEffect(() => {
    api.get("/ai/recommendations").then((r) => setRecs(r.data.data)).catch(() => setRecs(null));
  }, []);

  const send = async (text) => {
    const message = (text ?? input).trim();
    if (!message || busy) return;
    const history = msgs.map(({ role, content }) => ({ role, content }));
    setMsgs((m) => [...m, { role: "user", content: message }]);
    setInput("");
    setBusy(true);
    try {
      const r = await api.post("/ai/coach", { message, history });
      setMsgs((m) => [...m, { role: "assistant", content: r.data.data.reply, sources: r.data.data.sources, offline: r.data.data.model === "offline" }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "assistant", content: errMsg(e, "The coach is unavailable right now."), error: true }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 mb-5">
      <h5 className="mb-3" style={{ color: "rgb(0, 203, 184)" }}>AI Coach</h5>
      <div className="row g-3">
        <div className="col-lg-8">
          <div className="card p-3 d-flex flex-column" style={{ height: 560 }}>
            <div className="flex-fill overflow-auto pe-1" data-testid="chat-log">
              {msgs.length === 0 && (
                <div className="text-muted small">
                  Ask about technique, training plans or your progress. The coach reads your courses, practice log and video analyses.
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {STARTERS.map((s) => <button key={s} className="btn btn-sm btn-outline-secondary" onClick={() => send(s)}>{s}</button>)}
                  </div>
                </div>
              )}
              {msgs.map((m, i) => (
                <div key={i} className={`d-flex mb-2 ${m.role === "user" ? "justify-content-end" : ""}`}>
                  <div className={`p-2 rounded-3 small ${m.role === "user" ? "bg-primary text-white" : m.error ? "bg-warning-subtle" : "bg-light"}`} style={{ maxWidth: "85%", whiteSpace: "pre-wrap" }}>
                    {m.content}
                    {m.sources?.length > 0 && !m.offline && <div className="text-muted mt-1" style={{ fontSize: 11 }}>Based on: {m.sources.slice(0, 3).join(" · ")}</div>}
                  </div>
                </div>
              ))}
              {busy && <div className="small text-muted">Coach is thinking...</div>}
              <div ref={end} />
            </div>
            <form className="d-flex gap-2 mt-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <input className="form-control" placeholder="Ask your coach..." value={input} onChange={(e) => setInput(e.target.value)} maxLength={2000} aria-label="Message" />
              <button className="btn btn-success" disabled={busy}>Send</button>
              {msgs.length > 0 && <button type="button" className="btn btn-outline-secondary" onClick={() => setMsgs([])} title="Clear chat">Clear</button>}
            </form>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card p-3">
            <strong className="small">Recommended for you</strong>
            {!recs ? (
              <small className="text-muted">Recommendations need the AI service.</small>
            ) : (
              <>
                {recs.drills.map((d, i) => (
                  <div key={i} className="small mt-2"><i className="bi bi-lightning-charge text-warning me-1" />{d.drill}<div className="text-muted">{d.because}</div></div>
                ))}
                {recs.nextLessons.map((l, i) => (
                  <div key={i} className="small mt-2"><i className="bi bi-play-circle me-1" />{l.lesson}<div className="text-muted">{l.course}</div></div>
                ))}
                <div className="mt-2 small fw-semibold">Courses</div>
                {recs.courses.map((c) => (
                  <div key={c.courseId} className="small mt-1"><Link to={`/course-details/${c.courseId}`}>{c.title}</Link><div className="text-muted">{c.why.join(", ")}</div></div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiCoach;
