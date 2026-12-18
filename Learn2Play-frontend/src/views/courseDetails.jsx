import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import InstructorImg from "../assets/images/instructor-Avatar.jpg";
import axios from "axios";
import { toast } from "react-toastify";
import { decode } from "jwt-js-decode";

const CourseDetails = () => {
  const [activeTab, setActiveTab] = useState("courseInfo");
  const [courseDetails, setCourseDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isWishlist, setIsWishlist] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewList, setReviewList] = useState([]);

  const { id: courseId } = useParams();

  const getEmbedUrl = (url) => {
    if (!url) return "https://www.youtube.com/embed/1d8bL_L3v_s";
    const match = url.match(
      /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
    );
    return match ? `https://www.youtube.com/embed/${match[1]}?rel=0` : url;
  };

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL_REMOTE}/courses/${courseId}`
      );
      if (response.status === 200 && response.data.data) {
        setCourseDetails(response.data.data);
        if (response.data.data.reviews && Array.isArray(response.data.data.reviews)) {
          setReviewList(response.data.data.reviews);
        }
      } else {
        toast.error("Course not found");
      }
    } catch (error) {
      console.error("Error fetching course:", error);
      toast.error(error.response?.data?.message || "Failed to load course details");
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL_REMOTE}/view-Review-courseId`,
        { courseId }
      );
      if (response.status === 200 && Array.isArray(response.data.data)) {
        setReviewList(response.data.data);
      }
    } catch (error) {
      console.log("Failed to fetch reviews:", error);
    }
  };

  const handleWishlist = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.info("Please login to save to your Wishlist");
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL_REMOTE}/add-wishlist`,
        { courseId },
        { headers: { Authorization: token } }
      );
      if (response.status === 200) {
        setIsWishlist(!isWishlist);
        toast.success(
          isWishlist ? "Removed from Wishlist" : "Saved to your Wishlist!"
        );
      }
    } catch (error) {
      console.error("Wishlist toggle error:", error);
      toast.error("Failed to update wishlist");
    }
  };

  const handleEnroll = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.info("Please login to enroll in this Masterclass");
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL_REMOTE}/add-enrolled`,
        { courseId },
        { headers: { Authorization: token } }
      );
      if (response.status === 200) {
        setIsEnrolled(true);
        toast.success("🎉 Successfully enrolled in this Masterclass!");
      } else {
        toast.info(response.data?.message || "Already enrolled!");
        setIsEnrolled(true);
      }
    } catch (error) {
      console.error("Enrollment error:", error);
      toast.error(error.response?.data?.message || "Enrollment failed");
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) {
      toast.info("Please login to leave a review");
      return;
    }

    try {
      setSubmittingReview(true);
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL_REMOTE}/add-review`,
        {
          reviewDetails: { rating, reviewText },
          courseId,
        },
        { headers: { Authorization: token } }
      );

      if (response.status === 201 || response.status === 200) {
        toast.success("Review submitted successfully!");
        setReviewText("");
        fetchReviews();
      }
    } catch (error) {
      console.error("Add review error:", error);
      toast.error(error.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  useEffect(() => {
    if (courseId) {
      fetchCourseDetails();
      fetchReviews();
    }
  }, [courseId]);

  if (loading) {
    return (
      <div className="container py-5 text-center my-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="text-muted mt-3">Loading athletic masterclass...</p>
      </div>
    );
  }

  if (!courseDetails) {
    return (
      <div className="container py-5 text-center my-5">
        <h2>Course Not Found</h2>
        <p className="text-muted">The requested sports masterclass could not be located.</p>
        <Link to="/courses" className="btn btn-primary rounded-pill px-4 mt-2">
          Back to Courses
        </Link>
      </div>
    );
  }

  const category = courseDetails.courseCategory || "Sports";
  const teacher = courseDetails.teacherId || {};

  // Dynamic athletic curriculum modules
  const getCurriculumModules = (catName) => {
    const cat = (catName || "").toLowerCase();
    if (cat.includes("football") || cat.includes("soccer")) {
      return [
        {
          id: "mod1",
          title: "Module 1: Ball Mastery & First Touch Mechanics",
          drills: [
            { title: "Dynamic First Touch Under Defensive Pressure", time: "14:20", type: "Video Breakdown", free: true },
            { title: "Inside/Outside Foot Agility Weave", time: "08:45", type: "Solo Routine", free: false },
            { title: "High-Velocity Rebounder Wall Passes", time: "12:10", type: "Solo Routine", free: false },
          ],
        },
        {
          id: "mod2",
          title: "Module 2: 360-Degree Spatial Scanning & Field Awareness",
          drills: [
            { title: "Pre-Reception Shoulder Checks & Vision Blindspots", time: "11:35", type: "Video Breakdown", free: false },
            { title: "Receiving on the Half-Turn for Fast Transitions", time: "16:00", type: "Movement Analysis", free: false },
          ],
        },
        {
          id: "mod3",
          title: "Module 3: Clinical Finishing & 1v1 Feints",
          drills: [
            { title: "Curled & Driven Finishing Low Inside 18 Yards", time: "15:10", type: "Video Breakdown", free: false },
            { title: "Body Feint, Stepovers & Change of Pace", time: "09:50", type: "Solo Routine", free: false },
          ],
        },
        {
          id: "mod4",
          title: "Module 4: 90-Minute Aerobic Match Stamina Conditioning",
          drills: [
            { title: "HIIT Football Shuttle Intervals", time: "18:40", type: "Conditioning Set", free: false },
            { title: "Post-Match Kinetic Leg Mobility Routine", time: "10:15", type: "Recovery Guide", free: false },
          ],
        },
      ];
    }
    if (cat.includes("cricket")) {
      return [
        {
          id: "mod1",
          title: "Module 1: Technical Batting Stance, Grip & Balance",
          drills: [
            { title: "Weight Transfer on Front-Foot Cover Drive", time: "12:50", type: "Video Breakdown", free: true },
            { title: "Straight Drive Alignment & Base Stability", time: "15:30", type: "Solo Routine", free: false },
          ],
        },
        {
          id: "mod2",
          title: "Module 2: Playing Fast Swing & Seam Movement",
          drills: [
            { title: "Late Soft Hands vs Late In-Swing", time: "14:15", type: "Video Breakdown", free: false },
            { title: "Back Foot Defense & Cut Shot Precision", time: "11:40", type: "Movement Analysis", free: false },
          ],
        },
        {
          id: "mod3",
          title: "Module 3: Modern T20 Power Hitting Mechanics",
          drills: [
            { title: "Bat Speed Acceleration & Hip Torque Release", time: "16:45", type: "Video Breakdown", free: false },
            { title: "Clearing Outfield Boundaries Under Pressure", time: "13:20", type: "Solo Routine", free: false },
          ],
        },
        {
          id: "mod4",
          title: "Module 4: Bowling Alignment & Slip Reflex Defense",
          drills: [
            { title: "Wrist Cock & Upright Seam Rotation Alignment", time: "17:10", type: "Movement Analysis", free: false },
            { title: "High-Pressure Slip Catching Reflex Work", time: "09:30", type: "Solo Routine", free: false },
          ],
        },
      ];
    }
    return [
      {
        id: "mod1",
        title: "Module 1: Kinetic Foundations & Athletic Ready Stance",
        drills: [
          { title: "Core Kinetic Alignment & Biomechanics", time: "12:00", type: "Video Breakdown", free: true },
          { title: "Fundamental Movement & Balance Execution", time: "15:20", type: "Solo Routine", free: false },
        ],
      },
      {
        id: "mod2",
        title: "Module 2: Power Generation & Technical Accuracy",
        drills: [
          { title: "Rotational Torque Through Core & Limbs", time: "14:40", type: "Movement Analysis", free: false },
          { title: "Target Precision & Repetition Drills", time: "16:15", type: "Solo Routine", free: false },
        ],
      },
      {
        id: "mod3",
        title: "Module 3: Match Tactics & Opponent Anticipation",
        drills: [
          { title: "Reading Opponent Movement Cues Instantly", time: "13:50", type: "Video Breakdown", free: false },
          { title: "Winning Sequences for Match Points", time: "18:00", type: "Tactical Review", free: false },
        ],
      },
      {
        id: "mod4",
        title: "Module 4: Athletic Conditioning & Recovery Protocol",
        drills: [
          { title: "High-Intensity Endurance Intervals", time: "19:10", type: "Conditioning Set", free: false },
          { title: "Joint Mobility & Active Post-Drill Recovery", time: "10:00", type: "Recovery Guide", free: false },
        ],
      },
    ];
  };

  const curriculum = getCurriculumModules(category);

  return (
    <div className="course-details-page container my-5 py-4">
      {/* BREADCRUMB & CATEGORY BADGE */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-2">
          <Link to="/courses" className="text-decoration-none text-muted small">
            Courses
          </Link>
          <span className="text-muted small">/</span>
          <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-1">
            {category}
          </span>
          <span className="badge bg-warning bg-opacity-10 text-dark rounded-pill px-3 py-1">
            ⭐ 4.9 ({reviewList.length} reviews)
          </span>
        </div>

        {/* Wishlist & Share buttons */}
        <div className="d-flex align-items-center gap-3">
          <button
            type="button"
            className={`btn btn-sm rounded-pill px-3 d-flex align-items-center gap-2 ${
              isWishlist ? "btn-warning text-dark" : "btn-outline-secondary"
            }`}
            onClick={handleWishlist}
          >
            <i className={`bi ${isWishlist ? "bi-bookmark-fill" : "bi-bookmark"}`}></i>
            <span>{isWishlist ? "In Wishlist" : "Save to Wishlist"}</span>
          </button>
        </div>
      </div>

      {/* TITLE & HEADER */}
      <h1 className="fw-bold text-dark mb-4">{courseDetails.courseTitle}</h1>

      <div className="row g-4">
        {/* MAIN COLUMN (Video & Content) */}
        <div className="col-lg-8">
          {/* HD VIDEO PLAYER */}
          <div className="ratio ratio-16x9 rounded-4 overflow-hidden shadow-sm border mb-4 bg-dark">
            <iframe
              id="player"
              src={getEmbedUrl(courseDetails.videoLink)}
              title={courseDetails.courseTitle}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>

          {/* NAVIGATION TABS */}
          <div className="d-flex gap-2 border-bottom pb-3 mb-4">
            <button
              className={`btn rounded-pill px-4 py-2 fw-semibold ${
                activeTab === "courseInfo"
                  ? "btn-primary text-white shadow-sm"
                  : "btn-light text-secondary"
              }`}
              onClick={() => setActiveTab("courseInfo")}
            >
              <i className="bi bi-info-circle me-1"></i> Masterclass Info
            </button>
            <button
              className={`btn rounded-pill px-4 py-2 fw-semibold ${
                activeTab === "reviews"
                  ? "btn-primary text-white shadow-sm"
                  : "btn-light text-secondary"
              }`}
              onClick={() => setActiveTab("reviews")}
            >
              <i className="bi bi-star-fill text-warning me-1"></i> Reviews ({reviewList.length})
            </button>
          </div>

          {activeTab === "courseInfo" ? (
            <div>
              {/* ABOUT COURSE */}
              <div className="mb-5">
                <h4 className="fw-bold text-dark mb-3">About This Sports Masterclass</h4>
                <div
                  className="text-secondary lh-lg"
                  dangerouslySetInnerHTML={{ __html: courseDetails.aboutCourse }}
                />
              </div>

              {/* WHAT YOU WILL LEARN */}
              {Array.isArray(courseDetails.learnItems) && courseDetails.learnItems.length > 0 && (
                <div className="mb-5 p-4 bg-light rounded-4 border">
                  <h4 className="fw-bold text-dark mb-3">
                    <i className="bi bi-check-circle-fill text-success me-2"></i>
                    What You Will Master
                  </h4>
                  <div className="row g-3">
                    {courseDetails.learnItems.map((item, index) => (
                      <div key={index} className="col-md-6">
                        <div className="d-flex align-items-start gap-2">
                          <i className="bi bi-check2 text-primary fs-5 mt-n1"></i>
                          <span className="text-dark small fw-medium">{item}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CURRICULUM MODULE ACCORDION */}
              <div className="mb-5">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4 className="fw-bold text-dark m-0">Curriculum & Video Drills</h4>
                  <span className="text-muted small">
                    {curriculum.length} Modules • {curriculum.reduce((acc, m) => acc + m.drills.length, 0)} Lessons
                  </span>
                </div>

                <div className="accordion rounded-4 overflow-hidden border shadow-xs" id="curriculumAccordion">
                  {curriculum.map((mod, index) => (
                    <div className="accordion-item border-0 border-bottom" key={mod.id}>
                      <h2 className="accordion-header" id={`heading-${mod.id}`}>
                        <button
                          className={`accordion-button fw-bold py-3 ${index !== 0 ? "collapsed" : ""}`}
                          type="button"
                          data-bs-toggle="collapse"
                          data-bs-target={`#collapse-${mod.id}`}
                          aria-expanded={index === 0 ? "true" : "false"}
                          aria-controls={`collapse-${mod.id}`}
                        >
                          <span className="me-auto">{mod.title}</span>
                          <span className="badge bg-light text-muted border rounded-pill me-3 small">
                            {mod.drills.length} drills
                          </span>
                        </button>
                      </h2>
                      <div
                        id={`collapse-${mod.id}`}
                        className={`accordion-collapse collapse ${index === 0 ? "show" : ""}`}
                        aria-labelledby={`heading-${mod.id}`}
                        data-bs-parent="#curriculumAccordion"
                      >
                        <div className="accordion-body p-0">
                          <div className="list-group list-group-flush">
                            {mod.drills.map((drill, dIdx) => (
                              <div
                                key={dIdx}
                                className="list-group-item d-flex align-items-center justify-content-between py-3 px-4 hover-bg-light"
                              >
                                <div className="d-flex align-items-center gap-3">
                                  <i className="bi bi-play-circle text-primary fs-5"></i>
                                  <div>
                                    <span className="fw-medium text-dark d-block small">
                                      {drill.title}
                                    </span>
                                    <span className="text-muted small" style={{ fontSize: "11px" }}>
                                      {drill.type}
                                    </span>
                                  </div>
                                </div>
                                <div className="d-flex align-items-center gap-3">
                                  {drill.free ? (
                                    <span className="badge bg-success-subtle text-success small">
                                      Free Preview
                                    </span>
                                  ) : (
                                    <i className="bi bi-lock-fill text-muted small"></i>
                                  )}
                                  <span className="text-muted small">{drill.time}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* REVIEWS TAB */
            <div>
              <div className="card p-4 rounded-4 border shadow-sm mb-4 bg-light">
                <div className="row align-items-center g-4 text-center text-md-start">
                  <div className="col-md-4 text-center border-end">
                    <h1 className="display-4 fw-bold text-dark mb-1">4.9</h1>
                    <div className="text-warning mb-1">
                      <i className="bi bi-star-fill me-1"></i>
                      <i className="bi bi-star-fill me-1"></i>
                      <i className="bi bi-star-fill me-1"></i>
                      <i className="bi bi-star-fill me-1"></i>
                      <i className="bi bi-star-fill me-1"></i>
                    </div>
                    <p className="text-muted small mb-0">Based on {reviewList.length} verified ratings</p>
                  </div>
                  <div className="col-md-8">
                    <h6 className="fw-bold mb-2 text-dark">Athlete Satisfaction Rate</h6>
                    <p className="text-secondary small mb-0">
                      98% of athletes report immediate improvement in technique, game speed, and situational field confidence within 3 weeks of training.
                    </p>
                  </div>
                </div>
              </div>

              {/* WRITE A REVIEW FORM */}
              <div className="card p-4 rounded-4 border shadow-sm mb-4 bg-white">
                <h5 className="fw-bold text-dark mb-3">
                  <i className="bi bi-pencil-square text-primary me-2"></i> Write an Athlete Review
                </h5>
                <form onSubmit={handleAddReview}>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Your Rating</label>
                    <div className="d-flex gap-2 fs-4 text-warning">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <i
                          key={star}
                          className={`bi ${star <= rating ? "bi-star-fill" : "bi-star"} cursor-pointer`}
                          onClick={() => setRating(star)}
                          style={{ cursor: "pointer" }}
                        ></i>
                      ))}
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Your Feedback</label>
                    <textarea
                      className="form-control rounded-3"
                      rows="3"
                      placeholder="Describe how this drill routine helped your game..."
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      required
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill px-4 py-2 fw-semibold"
                    disabled={submittingReview}
                  >
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              </div>

              {/* REVIEWS LIST */}
              <div className="reviews-list">
                <h5 className="fw-bold text-dark mb-3">Verified Athlete Reviews</h5>
                {reviewList.length > 0 ? (
                  <div className="d-flex flex-column gap-3">
                    {reviewList.map((rev, index) => (
                      <div key={rev._id || index} className="p-3 bg-white rounded-4 border shadow-xs">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <div className="d-flex align-items-center gap-2">
                            <div
                              className="rounded-circle bg-primary bg-opacity-10 text-primary fw-bold d-flex align-items-center justify-content-center"
                              style={{ width: "36px", height: "36px" }}
                            >
                              {rev.student?.firstname ? rev.student.firstname.charAt(0) : "A"}
                            </div>
                            <div>
                              <span className="fw-bold text-dark small d-block">
                                {rev.student?.firstname ? `${rev.student.firstname} ${rev.student.lastname || ""}` : "Verified Athlete"}
                              </span>
                              <span className="text-muted" style={{ fontSize: "11px" }}>
                                Enrolled Athlete
                              </span>
                            </div>
                          </div>
                          <div className="text-warning small">
                            {[...Array(5)].map((_, i) => (
                              <i
                                key={i}
                                className={`bi ${i < (rev.rating || 5) ? "bi-star-fill" : "bi-star"}`}
                              ></i>
                            ))}
                          </div>
                        </div>
                        <p className="text-secondary small mb-0">{rev.reviewText}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted">No reviews yet. Be the first athlete to review!</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* SIDEBAR COLUMN (Enrollment & Coach info) */}
        <div className="col-lg-4">
          <div className="position-sticky" style={{ top: "100px" }}>
            {/* ENROLLMENT CARD */}
            <div className="card rounded-4 border shadow-sm p-4 bg-white mb-4">
              <div className="d-flex align-items-baseline justify-content-between mb-3">
                <h3 className="fw-bold text-dark mb-0">Free</h3>
                <span className="badge bg-success-subtle text-success">Complimentary Access</span>
              </div>

              <button
                type="button"
                className={`btn btn-lg w-100 rounded-pill py-2 fw-semibold mb-3 ${
                  isEnrolled ? "btn-success" : "btn-primary shadow-sm"
                }`}
                onClick={handleEnroll}
              >
                {isEnrolled ? (
                  <span>
                    <i className="bi bi-check2-circle me-1"></i> Already Enrolled
                  </span>
                ) : (
                  <span>
                    <i className="bi bi-lightning-charge-fill me-1"></i> Enroll In Masterclass
                  </span>
                )}
              </button>

              <div className="d-flex flex-column gap-2 pt-3 border-top text-secondary small">
                <div className="d-flex justify-content-between">
                  <span>
                    <i className="bi bi-bar-chart me-2 text-primary"></i> Skill Level
                  </span>
                  <span className="fw-semibold text-dark">All Levels</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>
                    <i className="bi bi-people me-2 text-primary"></i> Enrolled Athletes
                  </span>
                  <span className="fw-semibold text-dark">1,200+</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>
                    <i className="bi bi-clock me-2 text-primary"></i> Total Duration
                  </span>
                  <span className="fw-semibold text-dark">12 Hours</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>
                    <i className="bi bi-award me-2 text-primary"></i> Certificate
                  </span>
                  <span className="fw-semibold text-dark">Included</span>
                </div>
              </div>
            </div>

            {/* COACH CARD */}
            <div className="card rounded-4 border shadow-sm p-4 bg-white mb-4">
              <span className="text-muted small fw-semibold text-uppercase mb-2 d-block">
                Masterclass Instructor
              </span>
              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="rounded-circle overflow-hidden border border-2 border-primary"
                  style={{ width: "56px", height: "56px" }}
                >
                  <img
                    src={InstructorImg}
                    alt={teacher.username || "Coach"}
                    className="w-100 h-100 object-fit-cover"
                  />
                </div>
                <div>
                  <h5 className="fw-bold mb-0 text-dark">
                    {teacher.username || `${teacher.firstname || "Coach"} ${teacher.lastname || ""}`}
                  </h5>
                  <p className="text-muted small mb-0">{teacher.expertise || "Sports Specialist"}</p>
                </div>
              </div>
              <p className="text-secondary small mb-3">
                {teacher.aboutInfo || "Professional mentor dedicated to helping athletes excel with match-tested techniques."}
              </p>
              <Link to="/forum" className="btn btn-outline-primary btn-sm rounded-pill w-100 fw-semibold">
                Ask Coach in Community Forum
              </Link>
            </div>

            {/* REQUIREMENTS & MATERIALS */}
            {Array.isArray(courseDetails.requirementItems) && courseDetails.requirementItems.length > 0 && (
              <div className="card rounded-4 border shadow-sm p-4 bg-white">
                <h6 className="fw-bold text-dark mb-3">
                  <i className="bi bi-tools text-warning me-2"></i> Equipment Checklist
                </h6>
                <ul className="list-unstyled mb-0 d-flex flex-column gap-2 text-secondary small">
                  {courseDetails.requirementItems.map((req, index) => (
                    <li key={index} className="d-flex align-items-start gap-2">
                      <i className="bi bi-dot text-primary fs-5 mt-n2"></i>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;
