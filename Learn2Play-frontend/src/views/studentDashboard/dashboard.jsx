import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import ProgressCourseItem from "../../components/progressCourseItem";
import CourseItems from "../../components/courseItem";

const Dashboard = () => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchStudentData = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      // Fetch enrolled courses
      const enrolledRes = await axios.post(
        `${import.meta.env.VITE_API_URL_REMOTE}/view-enrolled-by-studentID`,
        { headers: { Authorization: token } }
      );
      if (enrolledRes.status === 200 && Array.isArray(enrolledRes.data.data)) {
        setEnrolledCourses(enrolledRes.data.data);
      }

      // Fetch wishlist count
      const wishlistRes = await axios.post(
        `${import.meta.env.VITE_API_URL_REMOTE}/view-wishlist`,
        { headers: { Authorization: token } }
      );
      if (wishlistRes.status === 200 && Array.isArray(wishlistRes.data.data)) {
        setWishlistCount(wishlistRes.data.data.length);
      }
    } catch (err) {
      console.log("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, []);

  const enrolledCount = enrolledCourses.length;

  return (
    <div className="athlete-dashboard card m-0 p-4 border-0 shadow-sm rounded-4 bg-white mb-4">
      {/* HEADER BANNER */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-1 mb-1 fw-bold">
            <i className="bi bi-speedometer2 me-1"></i> Athlete Performance Hub
          </span>
          <h3 className="fw-bold text-dark m-0">Training Dashboard</h3>
          <p className="text-muted small m-0">
            Track your sports progression, active drill routines, and coach feedback.
          </p>
        </div>
        <Link to="/courses" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold mt-3 mt-md-0">
          <i className="bi bi-plus-circle me-1"></i> Explore More Drills
        </Link>
      </div>

      {/* METRIC STAT CARDS */}
      <div className="row g-3 mb-4">
        {/* Enrolled */}
        <div className="col-sm-6 col-lg-4">
          <div className="card p-3 border-0 rounded-4 shadow-xs bg-light h-100 hover-lift transition-all">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle p-3 d-flex align-items-center justify-content-center"
                style={{ backgroundColor: "rgba(37,99,235,0.15)", width: "52px", height: "52px" }}
              >
                <i className="bi bi-mortarboard-fill text-primary fs-4"></i>
              </div>
              <div>
                <h3 className="fw-bold text-dark mb-0">{enrolledCount}</h3>
                <span className="text-secondary small fw-medium">Enrolled Masterclasses</span>
              </div>
            </div>
          </div>
        </div>

        {/* Wishlist */}
        <div className="col-sm-6 col-lg-4">
          <div className="card p-3 border-0 rounded-4 shadow-xs bg-light h-100 hover-lift transition-all">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle p-3 d-flex align-items-center justify-content-center"
                style={{ backgroundColor: "rgba(234,88,12,0.15)", width: "52px", height: "52px" }}
              >
                <i className="bi bi-bookmark-star-fill text-warning fs-4"></i>
              </div>
              <div>
                <h3 className="fw-bold text-dark mb-0">{wishlistCount}</h3>
                <span className="text-secondary small fw-medium">Saved To Wishlist</span>
              </div>
            </div>
          </div>
        </div>

        {/* Practice Hours */}
        <div className="col-sm-6 col-lg-4">
          <div className="card p-3 border-0 rounded-4 shadow-xs bg-light h-100 hover-lift transition-all">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle p-3 d-flex align-items-center justify-content-center"
                style={{ backgroundColor: "rgba(5,150,105,0.15)", width: "52px", height: "52px" }}
              >
                <i className="bi bi-stopwatch-fill text-success fs-4"></i>
              </div>
              <div>
                <h3 className="fw-bold text-dark mb-0">24.5 hrs</h3>
                <span className="text-secondary small fw-medium">Practice Time Logged</span>
              </div>
            </div>
          </div>
        </div>

        {/* Drill Completion Rate */}
        <div className="col-sm-6 col-lg-4">
          <div className="card p-3 border-0 rounded-4 shadow-xs bg-light h-100 hover-lift transition-all">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle p-3 d-flex align-items-center justify-content-center"
                style={{ backgroundColor: "rgba(124,58,237,0.15)", width: "52px", height: "52px" }}
              >
                <i className="bi bi-check2-circle text-info fs-4"></i>
              </div>
              <div>
                <h3 className="fw-bold text-dark mb-0">85%</h3>
                <span className="text-secondary small fw-medium">Drill Completion Rate</span>
              </div>
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="col-sm-6 col-lg-4">
          <div className="card p-3 border-0 rounded-4 shadow-xs bg-light h-100 hover-lift transition-all">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle p-3 d-flex align-items-center justify-content-center"
                style={{ backgroundColor: "rgba(217,119,6,0.15)", width: "52px", height: "52px" }}
              >
                <i className="bi bi-trophy-fill text-warning fs-4"></i>
              </div>
              <div>
                <h3 className="fw-bold text-dark mb-0">3 Badges</h3>
                <span className="text-secondary small fw-medium">First Touch, Power, EVF</span>
              </div>
            </div>
          </div>
        </div>

        {/* Community Q&A */}
        <div className="col-sm-6 col-lg-4">
          <div className="card p-3 border-0 rounded-4 shadow-xs bg-light h-100 hover-lift transition-all">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle p-3 d-flex align-items-center justify-content-center"
                style={{ backgroundColor: "rgba(15,118,110,0.15)", width: "52px", height: "52px" }}
              >
                <i className="bi bi-chat-square-dots-fill text-secondary fs-4"></i>
              </div>
              <div>
                <h3 className="fw-bold text-dark mb-0">4 Threads</h3>
                <span className="text-secondary small fw-medium">Community Q&A</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* IN PROGRESS DRILL HIGHLIGHTS */}
      <div className="mb-4">
        <h5 className="fw-bold text-dark mb-3">
          <i className="bi bi-play-circle-fill text-primary me-2"></i>
          Active Drill Routines
        </h5>
        <div className="row g-3">
          <div className="col-lg-6">
            <ProgressCourseItem
              title="First Touch & Spatial Scanning"
              category="Football"
              progress={80}
              nextLesson="High-Pressure Wall Rebounds"
            />
          </div>
          <div className="col-lg-6">
            <ProgressCourseItem
              title="Weight Transfer on Front Foot Drives"
              category="Cricket"
              progress={65}
              nextLesson="Fast In-Swing Defence"
            />
          </div>
        </div>
      </div>

      {/* ENROLLED COURSES SECTION */}
      <div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold text-dark m-0">My Enrolled Masterclasses</h5>
          <Link to="/student/enrolled-courses" className="text-primary small fw-semibold text-decoration-none">
            View All ({enrolledCount}) <i className="bi bi-arrow-right"></i>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
            <p className="text-muted small mt-2">Loading your enrolled courses...</p>
          </div>
        ) : enrolledCourses.length > 0 ? (
          <div className="row g-3">
            {enrolledCourses.map((course) => (
              <div key={course._id} className="col-md-6 col-lg-4">
                <CourseItems
                  id={course._id}
                  title={course.courseTitle || course.title}
                  category={course.courseCategory || course.category}
                  instructor={course.teacherId?.username || course.teacherId?.firstname || "Coach"}
                  level="All Levels"
                  duration="12 Hours"
                  rating={5.0}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 bg-light rounded-4 text-center border">
            <i className="bi bi-trophy fs-1 text-muted mb-2 d-block"></i>
            <h6 className="fw-bold text-dark">No Masterclasses Enrolled Yet</h6>
            <p className="text-muted small mb-3">
              Explore our sports masterclasses and enroll to start your athletic training journey today.
            </p>
            <Link to="/courses" className="btn btn-primary rounded-pill px-4 btn-sm fw-semibold">
              Browse Masterclasses
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
