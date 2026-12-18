import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";

const BADGE = { approved: "bg-success", pending: "bg-warning text-dark", suspended: "bg-danger" };

// Admin: list players or mentors, and approve or suspend them.
const AccountsList = ({ kind }) => {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get("/admin/accounts", { params: { kind, status: status || undefined } });
      setRows(r.data.data);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, status]);

  const setAccountStatus = async (id, next) => {
    try {
      await api.patch(`/admin/accounts/${kind}/${id}`, { status: next });
      toast.success(`Account ${next}`);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <div className="card p-3 mt-3 mb-5">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="m-0" style={{ color: "rgb(0, 203, 184)" }}>{kind === "mentor" ? "Mentors" : "Players"}</h5>
        <select className="form-select form-select-sm w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All</option>
          <option value="pending">Pending approval</option>
          <option value="approved">Approved</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : rows.length === 0 ? (
        <p className="text-muted">No accounts match.</p>
      ) : (
        <table className="table table-sm align-middle small">
          <thead>
            <tr><th>Name</th><th>Email</th><th>{kind === "mentor" ? "Expertise" : "Enrolled"}</th><th>Joined</th><th>Status</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u._id}>
                <td>{u.username || `${u.firstname} ${u.lastname}`}</td>
                <td>{u.email}</td>
                <td>{kind === "mentor" ? u.expertise || "-" : (u.enrolledCourses || []).length}</td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td><span className={`badge ${BADGE[u.status || "approved"]}`}>{u.status || "approved"}</span></td>
                <td className="text-nowrap">
                  {u.status !== "approved" && (
                    <button className="btn btn-sm btn-success me-1" onClick={() => setAccountStatus(u._id, "approved")}>Approve</button>
                  )}
                  {u.status !== "suspended" && (
                    <button className="btn btn-sm btn-outline-danger" onClick={() => setAccountStatus(u._id, "suspended")}>Suspend</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AccountsList;
