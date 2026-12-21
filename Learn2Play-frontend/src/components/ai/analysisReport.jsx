import AngleChart from "./angleChart";
import { API_URL } from "../../config";

const STATUS = { ok: ["bg-success", "On target"], low: ["bg-warning text-dark", "Below target"], high: ["bg-warning text-dark", "Above target"] };

const ScoreRing = ({ score }) => {
  const r = 42, c = 2 * Math.PI * r, color = score >= 80 ? "#00a884" : score >= 60 ? "#F48C06" : "#e5484d";
  return (
    <svg width="110" height="110" viewBox="0 0 110 110" aria-label={`Score ${score} out of 100`}>
      <circle cx="55" cy="55" r={r} stroke="#eee" strokeWidth="10" fill="none" />
      <circle cx="55" cy="55" r={r} stroke={color} strokeWidth="10" fill="none" strokeDasharray={`${(score / 100) * c} ${c}`} transform="rotate(-90 55 55)" strokeLinecap="round" />
      <text x="55" y="62" textAnchor="middle" fontSize="26" fontWeight="600">{score}</text>
    </svg>
  );
};

// Full report for one analysed video: score, metrics with tips, key frames, chart, mentor comments.
const AnalysisReport = ({ analysis }) => {
  const r = analysis.result;
  if (analysis.status === "processing") return <div className="alert alert-info">Analysing your video... this usually takes 10 to 40 seconds.</div>;
  if (analysis.status === "failed") return <div className="alert alert-warning">Analysis failed: {analysis.error}</div>;
  if (!r) return null;
  if (!r.supported) return <div className="alert alert-info">{r.message} ({r.framesAnalysed} frames, player detected in {Math.round(r.playerDetectedRatio * 100)}%)</div>;
  return (
    <div>
      <div className="d-flex align-items-center gap-3 flex-wrap mb-3">
        <ScoreRing score={r.overallScore} />
        <div className="flex-fill">
          <h6 className="mb-1 text-capitalize">{r.sport} {r.drill} analysis</h6>
          <p className="mb-1">{r.summary}</p>
          <small className="text-muted">
            Detection confidence {Math.round(r.confidence * 100)}% · {r.framesAnalysed} frames · peak foot speed {r.peakFootSpeed} trunk lengths/s
          </small>
          {r.confidence < 0.6 && <div className="small text-warning mt-1">Low confidence: film side-on with your whole body in view for a more reliable result.</div>}
        </div>
      </div>

      <div className="row g-2 mb-3">
        {r.metrics.map((m) => (
          <div className="col-md-6" key={m.key}>
            <div className="border rounded p-2 h-100" data-testid="metric">
              <div className="d-flex justify-content-between">
                <strong className="small">{m.label}</strong>
                <span className={`badge ${STATUS[m.status][0]}`}>{STATUS[m.status][1]}</span>
              </div>
              <div className="small text-muted">
                {m.value}{m.unit === "°" ? "°" : ` ${m.unit}`} · target {m.target[0]} to {m.target[1]} · score {m.score}
              </div>
              <div className="small mt-1">{m.feedback}</div>
              {m.drills?.length > 0 && <div className="small mt-1"><i className="bi bi-lightning-charge text-warning" /> Try: {m.drills[0]}</div>}
            </div>
          </div>
        ))}
      </div>

      {r.keyframes?.length > 0 && (
        <div className="row g-2 mb-3">
          {r.keyframes.map((k) => (
            <div className="col-6 col-lg-3" key={k.phase}>
              <img src={k.image} alt={`${k.label} with pose skeleton`} className="img-fluid rounded border" />
            </div>
          ))}
        </div>
      )}

      <AngleChart series={r.series} phases={r.phases} />

      {analysis.videoFile && (
        <video className="w-100 mt-3 rounded" style={{ maxHeight: 360 }} controls src={`${API_URL}/uploads/videos/${analysis.videoFile}`} />
      )}

      {analysis.mentorComments?.length > 0 && (
        <div className="mt-3">
          <strong className="small">Mentor comments</strong>
          {analysis.mentorComments.map((c) => (
            <div key={c._id} className="small border-start border-3 ps-2 mt-1">
              {c.message} <span className="text-muted">({c.teacher ? `${c.teacher.firstname} ${c.teacher.lastname}` : "Mentor"}, {new Date(c.createdAt).toLocaleDateString()})</span>
            </div>
          ))}
        </div>
      )}
      <p className="small text-muted mt-3 mb-0">
        Scores are automated estimates from pose detection ({r.method}). They help you practise, but they don't replace a coach.
      </p>
    </div>
  );
};

export default AnalysisReport;
