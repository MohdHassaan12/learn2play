import { useDispatch } from "react-redux";
import { loginUser } from "../redux/actions/authActions";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import registerImg from "../assets/images/register-img.png";
import loginImg from "../assets/images/login-img.png";

const Login = ({ layout = "login" }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Top-level hook declaration to comply with React Rules of Hooks
  const [isLoginMode, setIsLoginMode] = useState(layout === "login");
  const [loading, setLoading] = useState(false);

  const [userData, setUserData] = useState({
    password: "",
    email: "",
  });

  const [userRegisterDetails, setRegisterDetails] = useState({
    email: "",
    firstname: "",
    lastname: "",
    phone: "",
    password: "",
    role: "student",
  });

  const redirectByRole = (role) => {
    const normalizedRole = (role || "").toLowerCase();
    if (normalizedRole === "student" || normalizedRole === "player") {
      navigate("/student/");
    } else if (normalizedRole === "teacher" || normalizedRole === "mentor") {
      navigate("/teacher/");
    } else if (normalizedRole === "admin") {
      navigate("/admin/");
    } else {
      navigate("/");
    }
  };

  const handleLoginSubmit = async (event) => {
    if (event) event.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL_REMOTE}/user-Login`,
        userData
      );

      if (response.status === 200 && response.data.data) {
        const token = response.data.data.token;
        localStorage.setItem("token", token);
        toast.success("Welcome back! Login successful.");

        // Dispatch action to Redux store
        dispatch(loginUser(response.data.data));

        setTimeout(() => {
          redirectByRole(response.data.data.role);
        }, 600);
      } else {
        toast.error(response.data.message || "Invalid credentials");
      }
    } catch (error) {
      console.error("Login failed:", error);
      toast.error(error.response?.data?.message || "Failed to login. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const executeQuickLogin = async (email, password) => {
    setLoading(true);
    setUserData({ email, password });

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL_REMOTE}/user-Login`,
        { email, password }
      );

      if (response.status === 200 && response.data.data) {
        const token = response.data.data.token;
        localStorage.setItem("token", token);
        toast.success(`⚡ Quick login successful as ${response.data.data.role}!`);

        dispatch(loginUser(response.data.data));

        setTimeout(() => {
          redirectByRole(response.data.data.role);
        }, 500);
      } else {
        toast.error("Quick login failed");
      }
    } catch (error) {
      console.error("Quick login failed:", error);
      toast.error("Quick login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Normalize role so backend receives "student" or "teacher"
    const payload = {
      ...userRegisterDetails,
      role: userRegisterDetails.role === "player" ? "student" : (userRegisterDetails.role === "mentor" ? "teacher" : userRegisterDetails.role || "student"),
    };

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL_REMOTE}/user-Register`,
        payload
      );

      if (response.status === 201 || response.data?.success) {
        toast.success("Registration successful! Please login.");
        setIsLoginMode(true);
        setUserData({
          email: userRegisterDetails.email,
          password: userRegisterDetails.password,
        });
      }
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(error.response?.data?.message || "Registration failed. Try with different email.");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginInputChange = (e) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  const handleRegisterInputChange = (e) => {
    const { name, value } = e.target;
    setRegisterDetails({ ...userRegisterDetails, [name]: value });
  };

  return (
    <div className="login-container container my-5 py-4">
      <div className="row align-items-center justify-content-center g-5">
        {/* Visual Graphic Column */}
        <div className="col-lg-6 d-none d-lg-block">
          <div className="position-relative text-center">
            <img
              src={isLoginMode ? loginImg : registerImg}
              alt="Learn2Play"
              className="img-fluid rounded-4 shadow-lg"
              style={{ maxHeight: "540px", objectFit: "cover" }}
            />
            <div className="mt-4 p-3 bg-white rounded-3 shadow-sm border text-start">
              <h6 className="fw-bold mb-1 text-primary">
                <i className="bi bi-shield-check me-2"></i>
                Pro Sports Coaching Network
              </h6>
              <p className="text-muted small mb-0">
                Join over 15,000 athletes training under certified international coaches across 6 disciplines.
              </p>
            </div>
          </div>
        </div>

        {/* Form Column */}
        <div className="col-lg-6 col-md-10">
          <div className="card border-0 shadow-sm p-4 p-md-5 rounded-4 bg-white">
            <div className="text-center mb-4">
              <span className="badge bg-warning bg-opacity-10 text-warning px-3 py-2 rounded-pill mb-2">
                <i className="bi bi-lightning-charge-fill me-1"></i> Learn2Play Sports
              </span>
              <h2 className="fw-bold text-dark">
                {isLoginMode ? "Welcome Back, Athlete!" : "Create Athlete Account"}
              </h2>
              <p className="text-secondary small">
                {isLoginMode
                  ? "Enter your credentials or use 1-click demo access below"
                  : "Start mastering your chosen sport with elite drill coaching"}
              </p>

              {/* Mode Toggle Tabs */}
              <div className="btn-group bg-light p-1 rounded-pill w-100 mt-2" role="group">
                <button
                  type="button"
                  className={`btn rounded-pill fw-semibold py-2 ${
                    isLoginMode ? "btn-primary text-white shadow-sm" : "btn-light text-secondary"
                  }`}
                  onClick={() => setIsLoginMode(true)}
                >
                  <i className="bi bi-box-arrow-in-right me-1"></i> Login
                </button>
                <button
                  type="button"
                  className={`btn rounded-pill fw-semibold py-2 ${
                    !isLoginMode ? "btn-primary text-white shadow-sm" : "btn-light text-secondary"
                  }`}
                  onClick={() => setIsLoginMode(false)}
                >
                  <i className="bi bi-person-plus me-1"></i> Register
                </button>
              </div>
            </div>

            {/* Quick 1-Click Demo Buttons */}
            {isLoginMode && (
              <div className="quick-demo-access mb-4 p-3 bg-light rounded-3 border border-dashed">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="small fw-bold text-secondary">
                    <i className="bi bi-lightning-fill text-warning me-1"></i> Instant 1-Click Demo
                  </span>
                  <span className="badge bg-success-subtle text-success small">Ready to Test</span>
                </div>
                <div className="d-grid gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm rounded-pill fw-medium text-start px-3 py-2 d-flex align-items-center justify-content-between"
                    onClick={() => executeQuickLogin("student@learn2play.com", "password123")}
                    disabled={loading}
                  >
                    <span>
                      <i className="bi bi-person-badge me-2"></i>
                      <strong>Athlete Login</strong> (student@learn2play.com)
                    </span>
                    <i className="bi bi-arrow-right"></i>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm rounded-pill fw-medium text-start px-3 py-2 d-flex align-items-center justify-content-between"
                    onClick={() => executeQuickLogin("coach.alex@learn2play.com", "password123")}
                    disabled={loading}
                  >
                    <span>
                      <i className="bi bi-trophy-fill text-warning me-2"></i>
                      <strong>Coach Alex Login</strong> (coach.alex@learn2play.com)
                    </span>
                    <i className="bi bi-arrow-right"></i>
                  </button>
                </div>
              </div>
            )}

            {isLoginMode ? (
              /* LOGIN FORM */
              <form onSubmit={handleLoginSubmit}>
                <div className="mb-3">
                  <label htmlFor="loginEmail" className="form-label small fw-semibold">
                    Email Address
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 rounded-start-pill ps-3">
                      <i className="bi bi-envelope text-secondary"></i>
                    </span>
                    <input
                      type="email"
                      id="loginEmail"
                      name="email"
                      className="form-control bg-light border-start-0 rounded-end-pill py-2"
                      placeholder="e.g. student@learn2play.com"
                      value={userData.email}
                      onChange={handleLoginInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <label htmlFor="loginPassword" className="form-label small fw-semibold">
                      Password
                    </label>
                    <Link to="/forget-password" className="small text-decoration-none text-muted">
                      Forgot Password?
                    </Link>
                  </div>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 rounded-start-pill ps-3">
                      <i className="bi bi-key text-secondary"></i>
                    </span>
                    <input
                      type="password"
                      id="loginPassword"
                      name="password"
                      className="form-control bg-light border-start-0 rounded-end-pill py-2"
                      placeholder="••••••••"
                      value={userData.password}
                      onChange={handleLoginInputChange}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 rounded-pill py-2 fw-semibold shadow-sm mt-3"
                  disabled={loading}
                >
                  {loading ? (
                    <span>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Signing In...
                    </span>
                  ) : (
                    <span>
                      <i className="bi bi-box-arrow-in-right me-1"></i> Sign In to Dashboard
                    </span>
                  )}
                </button>
              </form>
            ) : (
              /* REGISTER FORM */
              <form onSubmit={handleRegisterSubmit}>
                <div className="row g-2 mb-3">
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">First Name</label>
                    <input
                      type="text"
                      name="firstname"
                      className="form-control bg-light rounded-pill py-2"
                      placeholder="First name"
                      value={userRegisterDetails.firstname}
                      onChange={handleRegisterInputChange}
                      required
                    />
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">Last Name</label>
                    <input
                      type="text"
                      name="lastname"
                      className="form-control bg-light rounded-pill py-2"
                      placeholder="Last name"
                      value={userRegisterDetails.lastname}
                      onChange={handleRegisterInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control bg-light rounded-pill py-2"
                    placeholder="Enter your email"
                    value={userRegisterDetails.email}
                    onChange={handleRegisterInputChange}
                    required
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control bg-light rounded-pill py-2"
                      placeholder="+1 234 567 890"
                      value={userRegisterDetails.phone}
                      onChange={handleRegisterInputChange}
                      required
                    />
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">I Want To</label>
                    <select
                      name="role"
                      className="form-select bg-light rounded-pill py-2"
                      value={userRegisterDetails.role}
                      onChange={handleRegisterInputChange}
                    >
                      <option value="student">Learn & Train (Athlete)</option>
                      <option value="teacher">Coach & Teach (Mentor)</option>
                    </select>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Password</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control bg-light rounded-pill py-2"
                    placeholder="Create a secure password"
                    value={userRegisterDetails.password}
                    onChange={handleRegisterInputChange}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 rounded-pill py-2 fw-semibold shadow-sm mt-3"
                  disabled={loading}
                >
                  {loading ? (
                    <span>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Registering...
                    </span>
                  ) : (
                    <span>
                      <i className="bi bi-person-check me-1"></i> Complete Registration
                    </span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
