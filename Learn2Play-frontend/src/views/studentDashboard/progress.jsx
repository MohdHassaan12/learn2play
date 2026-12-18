import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";

const emptyLog = { drill: "", durationMinutes: 30, selfRating: 7, notes: "", date: new Date().toISOString().slice(0, 10) };

// Athlete progress: course completion, mentor feedback and independent practice tracking.
const Progress = () => {
  const [progress, setProgress] = useState([]);
  const [courses, setCourses] = useState({});
  const [practice, setPractice] = useState({ logs: [], weeks: [], totalMinutes: 0 });
  const [form, setForm] = useState(emptyLog);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [p, l] = await Promise.all([api.get("/progress"), api.get("/practice-logs")]);
      setProgress(p.data.data);
      setPractice(l.data.data);
      const details = await Promise.all(p.data.data.map((c) => api.get(`/courses/${c.courseId}`)));
      setCourses(Object.fromEntries(details.map((d) => [d.data.data._id, d.data.data])));
    } catch (e) {
      toast.error(errMsg(e, "Could not load progress"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (courseId, moduleId, completed) => {
    try {
      await api.post(`/progress/${courseId}/modules/${moduleId}`, { completed });
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const addLog = async (e) => {
    e.preventDefault();
    try {
      await api.post("/practice-logs", form);
      toast.success("Practice session logged");
      setForm(emptyLog);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const removeLog = async (id) => {
    try {
      await api.delete(`/practice-logs/${id}`);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  if (loading) return <div className="p-4">Loading your progress...</div>;
  const maxMin = Math.max(60, ...practice.weeks.map((w) => w.minutes));

  return (
    <div className="mt-3 mb-5">
      <h5 className="mb-3" style={{ color: "rgb(0, 203, 184)" }}>My Progress</h5>

      {progress.length === 0 && (
        <div className="card p-4 mb-3">
          You are not enrolled in any course yet. <Link to="/courses">Browse courses</Link>
        </div>
      )}

      {progress.map((p) => {
        const course = courses[p.courseId];
        const done = new Set(p.completedModules.map(String));
        return (
          <div className="card p-3 mb-3" key={p.courseId} data-testid="course-progress">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <h6 className="m-0">{p.courseTitle}</h6>
                <small className="text-muted">{p.courseCategory}</small>
              </div>
              <span className="badge bg-success fs-6">{p.percent}%</span>
            </div>
            <div className="progress my-2" style={{ height: 8 }}>
              <div className="progress-bar bg-success" style={{ width: `${p.percent}%` }} />
            </div>
            {course?.modules?.length ? (
              <ul className="list-unstyled mb-2">
                {course.modules.map((m) => (
                  <li key={m._id} className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`m-${m._id}`}
                      checked={done.has(String(m._id))}
                      onChange={(e) => toggle(p.courseId, m._id, e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor={`m-${m._id}`}>
                      {m.title} <span className="text-muted">({m.kind}, {m.durationMinutes} min)</span>
                    </label>
                  </li>
                ))}
              </ul>
            ) : (
              <small className="text-muted">This course has no modules yet.</small>
            )}
            {p.feedback?.length > 0 && (
              <div className="border-top pt-2">
                <strong className="small">Mentor feedback</strong>
                {p.feedback.map((f) => (
                  <div key={f._id} className="small mt-1">
                    <i className="bi bi-chat-quote me-1" />
                    {f.message}
                    {f.rating ? <span className="ms-2 text-warning">{"★".repeat(f.rating)}</span> : null}
                    <span className="text-muted ms-2">
                      {f.teacher ? `${f.teacher.firstname} ${f.teacher.lastname}` : "Mentor"}, {new Date(f.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <h5 className="mt-4 mb-3" style={{ color: "rgb(0, 203, 184)" }}>Practice tracker</h5>
      <div className="row g-3">
        <div className="col-lg-7">
          <div className="card p-3 h-100">
            <div className="d-flex justify-content-between">
              <strong className="small">Minutes practised per week (last 8 weeks)</strong>
              <small className="text-muted">Total: {practice.totalMinutes} min</small>
            </div>
            <div className="d-flex align-items-end gap-2 mt-3" style={{ height: 140 }} aria-label="Weekly practice minutes chart">
              {practice.weeks.map((w) => (
                <div key={w.weeksAgo} className="flex-fill text-center" title={`${w.minutes} min, ${w.sessions} sessions`}>
                  <div className="small text-muted">{w.minutes || ""}</div>
                  <div className="rounded-top" style={{ height: `${(w.minutes / maxMin) * 110}px`, background: "#49BBBD", minHeight: 2 }} />
                  <div className="small text-muted">{w.weeksAgo === 0 ? "now" : `-${w.weeksAgo}w`}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-lg-5">
          <form className="card p-3 h-100" onSubmit={addLog}>
            <strong className="small mb-2">Log a practice session</strong>
            <input className="form-control form-control-sm mb-2" placeholder="Drill, e.g. wall passes" required value={form.drill} onChange={(e) => setForm({ ...form, drill: e.target.value })} />
            <div className="d-flex gap-2 mb-2">
              <input type="number" min="1" max="600" className="form-control form-control-sm" title="Minutes" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} />
              <input type="number" min="1" max="10" className="form-control form-control-sm" title="Self rating 1-10" value={form.selfRating} onChange={(e) => setForm({ ...form, selfRating: e.target.value })} />
              <input type="date" className="form-control form-control-sm" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <textarea className="form-control form-control-sm mb-2" rows="2" placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <button className="btn btn-sm btn-success">Save session</button>
          </form>
        </div>
      </div>

      <div className="card p-3 mt-3">
        <strong className="small mb-2">Recent sessions</strong>
        {practice.logs.length === 0 ? (
          <small className="text-muted">No sessions logged yet.</small>
        ) : (
          <table className="table table-sm small mb-0">
            <thead>
              <tr><th>Date</th><th>Drill</th><th>Minutes</th><th>Rating</th><th>Notes</th><th /></tr>
            </thead>
            <tbody>
              {practice.logs.slice(0, 20).map((l) => (
                <tr key={l._id}>
                  <td>{new Date(l.date).toLocaleDateString()}</td>
                  <td>{l.drill}</td>
                  <td>{l.durationMinutes}</td>
                  <td>{l.selfRating ?? "-"}</td>
                  <td>{l.notes}</td>
                  <td><button className="btn btn-link btn-sm text-danger p-0" onClick={() => removeLog(l._id)} aria-label="Delete session"><i className="bi bi-trash" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Progress;
