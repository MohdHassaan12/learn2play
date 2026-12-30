import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";
import AnalysisReport from "../../components/ai/analysisReport";

// Upload a practice video and get an AI technique analysis (football kicks for now).
const AiAnalysis = () => {
  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ sport: "football", drill: "shot", kickingFoot: "" });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const poll = useRef(null);

  const loadList = useCallback(async () => {
    try {
      const r = await api.get("/ai/analyses");
      setList(r.data.data);
      return r.data.data;
    } catch (e) {
      toast.error(errMsg(e));
      return [];
    }
  }, []);

  const open = useCallback(async (id) => {
    try {
      const r = await api.get(`/ai/analyses/${id}`);
      setSelected(r.data.data);
      clearTimeout(poll.current);
      if (r.data.data.status === "processing") poll.current = setTimeout(() => open(id), 3000);
      else loadList();
    } catch (e) {
      toast.error(errMsg(e));
    }
  }, [loadList]);

  useEffect(() => {
    loadList().then((rows) => rows[0] && open(rows[0]._id));
    return () => clearTimeout(poll.current);
  }, [loadList, open]);

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return toast.error("Choose a video first");
    const fd = new FormData();
    fd.append("video", file);
    Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
    setUploading(true);
    try {
      const r = await api.post("/ai/analyses", fd);
      toast.success("Video uploaded. Analysing...");
      setFile(null);
      e.target.reset();
      await loadList();
      open(r.data.data._id);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setUploading(false);
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/ai/analyses/${id}`);
      if (selected?._id === id) setSelected(null);
      loadList();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <div className="mt-3 mb-5">
      <h5 className="mb-3" style={{ color: "rgb(0, 203, 184)" }}>AI Video Analysis</h5>
      <div className="row g-3">
        <div className="col-lg-4">
          <form className="card p-3 mb-3" onSubmit={submit}>
            <strong className="small mb-2">Analyse a practice video</strong>
            <label className="small" htmlFor="aiSport">Sport</label>
            <select id="aiSport" className="form-select form-select-sm mb-2" value={form.sport} onChange={(e) => setForm({ ...form, sport: e.target.value })}>
              <option value="football">Football (full analysis)</option>
              <option value="cricket">Cricket (pose tracking only, coming soon)</option>
              <option value="tennis">Tennis (pose tracking only, coming soon)</option>
            </select>
            {form.sport === "football" && (
              <>
                <label className="small" htmlFor="aiDrill">Action</label>
                <select id="aiDrill" className="form-select form-select-sm mb-2" value={form.drill} onChange={(e) => setForm({ ...form, drill: e.target.value })}>
                  <option value="shot">Shot (instep strike)</option>
                  <option value="pass">Pass</option>
                </select>
                <label className="small" htmlFor="aiFoot">Kicking foot</label>
                <select id="aiFoot" className="form-select form-select-sm mb-2" value={form.kickingFoot} onChange={(e) => setForm({ ...form, kickingFoot: e.target.value })}>
                  <option value="">Detect automatically</option>
                  <option value="right">Right</option>
                  <option value="left">Left</option>
                </select>
              </>
            )}
            <input type="file" accept="video/mp4,video/quicktime,video/webm" className="form-control form-control-sm mb-2" onChange={(e) => setFile(e.target.files[0])} aria-label="Practice video" />
            <button className="btn btn-success btn-sm" disabled={uploading}>{uploading ? "Uploading..." : "Upload and analyse"}</button>
            <ul className="small text-muted mt-2 mb-0 ps-3">
              <li>Film side-on, whole body in frame</li>
              <li>One kick per clip, up to 20 seconds</li>
              <li>60 fps (slow-motion) gives better results</li>
            </ul>
          </form>
          <div className="card p-2">
            <strong className="small p-1">Your analyses</strong>
            {list.length === 0 && <small className="text-muted p-1">No videos yet.</small>}
            {list.map((a) => (
              <div key={a._id} className={`d-flex justify-content-between align-items-center p-2 rounded ${selected?._id === a._id ? "bg-light" : ""}`} role="button" onClick={() => open(a._id)}>
                <span className="small text-capitalize">
                  {a.sport} {a.drill} · {new Date(a.createdAt).toLocaleDateString()}
                  <br />
                  <span className="text-muted">{a.status === "done" ? (a.result?.overallScore !== undefined ? `Score ${a.result.overallScore}` : "Pose only") : a.status}</span>
                </span>
                <button className="btn btn-link btn-sm text-danger p-0" onClick={(e) => { e.stopPropagation(); remove(a._id); }} aria-label="Delete analysis"><i className="bi bi-trash" /></button>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-8">
          <div className="card p-3">{selected ? <AnalysisReport analysis={selected} /> : <p className="text-muted m-0">Upload a video to see your technique report.</p>}</div>
        </div>
      </div>
    </div>
  );
};

export default AiAnalysis;
