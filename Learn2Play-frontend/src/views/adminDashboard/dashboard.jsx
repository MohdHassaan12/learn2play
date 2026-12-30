import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";

const Tile = ({ icon, color, value, label, to }) => {
  const body = (
    <div className="card p-4 justify-content-center align-items-center h-100">
      <div className="icon mb-3 p-3 pt-2 pb-2 rounded-circle d-flex align-items-center justify-content-center" style={{ backgroundColor: `${color}4d` }}>
        <i className={`fs-1 m-0 p-0 bi ${icon}`} style={{ color }} />
      </div>
      <h2 className="m-0 mb-2 p-0 text-center">{value}</h2>
      <p className="m-0 p-0 fw-medium text-center">{label}</p>
    </div>
  );
  return (
    <div className="col-lg-4 col-md-6 mb-3">
      {to ? <Link to={to} className="text-decoration-none text-reset">{body}</Link> : body}
    </div>
  );
};

// Admin analytics: live numbers from /admin/stats.
const Dashboard = () => {
  const [s, setS] = useState(null);
  useEffect(() => {
    api.get("/admin/stats").then((r) => setS(r.data.data)).catch((e) => toast.error(errMsg(e)));
  }, []);
  if (!s) return <div className="p-4">Loading platform analytics...</div>;
  const maxCat = Math.max(1, ...s.coursesByCategory.map((c) => c.courses));
  return (
    <div className="dashboard card m-0 p-3 mt-3 mb-5">
      <h5 className="mb-3" style={{ color: "rgb(0, 203, 184)" }}>Platform analytics</h5>
      <div className="row">
        <Tile icon="bi-people-fill" color="#49BBBD" value={s.players} label="Players" to="/admin/student-list" />
        <Tile icon="bi-person-badge-fill" color="#5B72EE" value={s.mentors} label="Mentors" to="/admin/teacher-list" />
        <Tile icon="bi-hourglass-split" color="#F48C06" value={s.pendingMentors + s.pendingPlayers} label="Waiting for approval" to="/admin/teacher-list" />
        <Tile icon="bi-book-fill" color="#00CBB8" value={s.courses} label="Courses" to="/admin/coursesList" />
        <Tile icon="bi-mortarboard-fill" color="#9DCCFF" value={s.enrollments} label="Enrollments" />
        <Tile icon="bi-chat-square-text-fill" color="#F25471" value={`${s.forumQuestions} / ${s.reviews}`} label="Forum questions / reviews" />
      </div>
      <h6 className="mt-2">Courses by sport</h6>
      {s.coursesByCategory.map((c) => (
        <div key={c.category} className="d-flex align-items-center gap-2 mb-1 small">
          <span style={{ width: 110 }}>{c.category}</span>
          <div className="flex-fill"><div className="rounded" style={{ width: `${(c.courses / maxCat) * 100}%`, height: 12, background: "#49BBBD" }} /></div>
          <span>{c.courses}</span>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;
