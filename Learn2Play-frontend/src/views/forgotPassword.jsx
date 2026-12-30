import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../api";

// Two steps: request a 6-digit code by email, then set a new password with it.
const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const requestCode = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api.post("/auth/forgot-password", { email });
      toast.success(r.data.message);
      setStep(2);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    if (password !== confirm) return toast.error("Passwords do not match");
    setBusy(true);
    try {
      const r = await api.post("/auth/reset-password", { email, otp, newPassword: password });
      toast.success(r.data.message);
      navigate("/login");
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-5 mt-5" style={{ maxWidth: 460 }}>
      <div className="card shadow-sm p-4 mt-5">
        <h3 className="mb-1">Reset your password</h3>
        <p className="text-muted small mb-4">
          {step === 1
            ? "Enter your account email and we'll send you a 6-digit code."
            : `Enter the code sent to ${email} and choose a new password.`}
        </p>
        {step === 1 ? (
          <form onSubmit={requestCode}>
            <label className="form-label small fw-semibold" htmlFor="fpEmail">Email</label>
            <input id="fpEmail" type="email" className="form-control mb-3" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="btn btn-primary w-100" disabled={busy}>{busy ? "Sending..." : "Send code"}</button>
          </form>
        ) : (
          <form onSubmit={reset}>
            <label className="form-label small fw-semibold" htmlFor="fpOtp">6-digit code</label>
            <input id="fpOtp" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} className="form-control mb-3" required value={otp} onChange={(e) => setOtp(e.target.value)} />
            <label className="form-label small fw-semibold" htmlFor="fpPw">New password</label>
            <input id="fpPw" type="password" minLength={8} className="form-control mb-3" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <label className="form-label small fw-semibold" htmlFor="fpPw2">Confirm new password</label>
            <input id="fpPw2" type="password" minLength={8} className="form-control mb-3" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            <button className="btn btn-primary w-100" disabled={busy}>{busy ? "Saving..." : "Set new password"}</button>
            <button type="button" className="btn btn-link w-100 mt-2" onClick={() => setStep(1)}>Use a different email</button>
          </form>
        )}
        <Link to="/login" className="small d-block text-center mt-3">Back to login</Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
