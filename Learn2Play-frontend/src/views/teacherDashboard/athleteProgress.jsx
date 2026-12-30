import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";

// Mentor view: progress of athletes in my courses, and a form to send feedback.
const AthleteProgress = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(4);

  const load = async () => {
    try {
      const r = await api.get("/teacher/students-progress");
      setRows(r.data.data);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const send = async (e) => {
    e.preventDefault();
    try {
      await api.post("/teacher/feedback", { studentId: target.studentId, courseId: target.courseId, message, rating });
      toast.success("Feedback sent");
      setTarget(null);
      setMessage("");
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="card p-3 mt-3 mb-5">
      <h5 style={{ color: "rgb(0, 203, 184)" }}>Athlete Progress</h5>
      {loading ? (
        <p>Loading...</p>
      ) : rows.length === 0 ? (
        <p className="text-muted">No athletes are enrolled in your courses yet.</p>
      ) : (
        <table className="table table-sm align-middle small">
          <thead>
            <tr><th>Athlete</th><th>Course</th><th style={{ width: 160 }}>Progress</th><th>Last activity</th><th>Feedback</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.studentId}-${r.courseId}`}>
                <td>{r.studentName}<div className="text-muted">{r.email}</div></td>
                <td>{r.courseTitle}</td>
                <td>
                  <div className="progress" style={{ height: 8 }}><div className="progress-bar bg-success" style={{ width: `${r.percent}%` }} /></div>
                  <span>{r.percent}%</span>
                </td>
                <td>{r.lastActivityAt ? new Date(r.lastActivityAt).toLocaleDateString() : "-"}</td>
                <td>{r.feedbackCount}</td>
                <td><button className="btn btn-sm btn-outline-primary" onClick={() => setTarget(r)}>Give feedback</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {target && (
        <form className="border rounded p-3 mt-2" onSubmit={send}>
          <strong className="small">Feedback for {target.studentName} on {target.courseTitle}</strong>
          <textarea className="form-control form-control-sm my-2" rows="3" required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What went well, and what to work on next" />
          <div className="d-flex gap-2 align-items-center">
            <label className="small" htmlFor="fbRating">Rating</label>
            <select id="fbRating" className="form-select form-select-sm w-auto" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <button className="btn btn-sm btn-success">Send</button>
            <button type="button" className="btn btn-sm btn-link" onClick={() => setTarget(null)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AthleteProgress;
