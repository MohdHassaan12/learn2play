// Small dependency-free SVG line chart for joint angles over time, with phase markers.
const COLORS = { kickingKnee: "#5B72EE", supportKnee: "#00CBB8", trunkLean: "#F48C06" };
const LABELS = { kickingKnee: "Kicking knee angle", supportKnee: "Standing knee angle", trunkLean: "Body lean" };

const AngleChart = ({ series, phases, height = 220 }) => {
  if (!series?.t?.length) return null;
  const W = 640, H = height, pad = { l: 40, r: 10, t: 10, b: 34 };
  const keys = Object.keys(COLORS).filter((k) => series[k]);
  const vals = keys.flatMap((k) => series[k]).filter((v) => v !== null);
  const yMin = Math.min(-30, ...vals), yMax = Math.max(180, ...vals);
  const t0 = series.t[0], t1 = series.t[series.t.length - 1] || 1;
  const x = (t) => pad.l + ((t - t0) / (t1 - t0 || 1)) * (W - pad.l - pad.r);
  const y = (v) => pad.t + (1 - (v - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
  const path = (k) =>
    series[k].map((v, i) => (v === null ? null : `${x(series.t[i]).toFixed(1)},${y(v).toFixed(1)}`)).filter(Boolean).join(" L ");
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-100" role="img" aria-label="Joint angles over time">
        {[0, 45, 90, 135, 180].map((g) => (
          <g key={g}>
            <line x1={pad.l} x2={W - pad.r} y1={y(g)} y2={y(g)} stroke="#eee" />
            <text x={pad.l - 6} y={y(g) + 4} fontSize="10" textAnchor="end" fill="#888">{g}°</text>
          </g>
        ))}
        {phases &&
          Object.entries(phases).map(([name, p], i) => (
            <g key={name}>
              <line x1={x(p.time)} x2={x(p.time)} y1={pad.t} y2={H - pad.b} stroke="#bbb" strokeDasharray="4 3" />
              <text x={x(p.time)} y={H - 16 + (i % 2) * 12} fontSize="10" textAnchor="middle" fill="#555">{name === "followThrough" ? "follow" : name}</text>
            </g>
          ))}
        {keys.map((k) => (
          <path key={k} d={`M ${path(k)}`} fill="none" stroke={COLORS[k]} strokeWidth="2" />
        ))}
      </svg>
      <div className="d-flex gap-3 small flex-wrap">
        {keys.map((k) => (
          <span key={k}><span style={{ display: "inline-block", width: 12, height: 3, background: COLORS[k], verticalAlign: "middle" }} /> {LABELS[k]}</span>
        ))}
      </div>
    </div>
  );
};

export default AngleChart;
