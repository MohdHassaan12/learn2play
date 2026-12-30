import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";
import AnalysisReport from "../../components/ai/analysisReport";

// Mentor view of athletes' AI-analysed practice videos, with comments.
const AthleteVideos = () => {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(null);
  const [comment, setComment] = useState("");

  useEffect(() => {
    api.get("/teacher/analyses").then((r) => setRows(r.data.data)).catch((e) => toast.error(errMsg(e)));
  }, []);

  const show = async (id) => {
    try {
      const r = await api.get(`/ai/analyses/${id}`);
      setOpen(r.data.data);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const send = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/ai/analyses/${open._id}/comments`, { message: comment });
      setComment("");
      toast.success("Comment sent");
      show(open._id);
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="card p-3 mt-3 mb-5">
      <h5 style={{ color: "rgb(0, 203, 184)" }}>Athlete Videos (AI analysed)</h5>
      {rows.length === 0 ? (
        <p className="text-muted">No analysed videos from your athletes yet.</p>
      ) : (
        <table className="table table-sm small align-middle">
          <thead><tr><th>Athlete</th><th>Action</th><th>Date</th><th>Score</th><th /></tr></thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a._id}>
                <td>{a.student?.firstname} {a.student?.lastname}</td>
                <td className="text-capitalize">{a.sport} {a.drill}</td>
                <td>{new Date(a.createdAt).toLocaleDateString()}</td>
                <td>{a.result?.overallScore ?? "-"}</td>
                <td><button className="btn btn-sm btn-outline-primary" onClick={() => show(a._id)}>Review</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {open && (
        <div className="border-top pt-3">
          <AnalysisReport analysis={open} />
          <form className="d-flex gap-2 mt-3" onSubmit={send}>
            <input className="form-control form-control-sm" placeholder="Add a coaching comment" value={comment} onChange={(e) => setComment(e.target.value)} required />
            <button className="btn btn-sm btn-success">Send</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AthleteVideos;
