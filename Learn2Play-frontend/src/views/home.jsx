import { API_URL } from "../config";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import CourseItems from "../components/courseItem";

// Import images
import heroImage from "../assets/images/hero-image.png";
import trainingFeaturesImg from "../assets/images/tools-for-teacher.png";
import assesmentImg from "../assets/images/assesment-img.png";
import coachAvatar from "../assets/images/instructor-Avatar.jpg";
import courseImg1 from "../assets/images/courseImg.png";
import courseImg2 from "../assets/images/blog-list-item-1.png";
import courseImg3 from "../assets/images/blog-list-item-2.png";
import courseImg4 from "../assets/images/blog-list-item-3.png";

// Import styles
import "../styles/home.scss";

const Home = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [heroSearch, setHeroSearch] = useState("");

  // Interactive Drill of the Day state
  const [drillSeconds, setDrillSeconds] = useState(60);
  const [isDrillRunning, setIsDrillRunning] = useState(false);
  const [drillReps, setDrillReps] = useState(0);
  const [drillCompleted, setDrillCompleted] = useState(false);
  const [drillStreak, setDrillStreak] = useState(() => {
    return parseInt(localStorage.getItem("drillStreak") || "3", 10);
  });

  const courseImages = [courseImg1, courseImg2, courseImg3, courseImg4];

  // Fetch real courses from backend
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/view-courses`
        );
        if (response.status === 200 && response.data.data) {
          setCourses(response.data.data);
        }
      } catch (err) {
        console.error("Failed to load featured courses:", err);
      } finally {
        setLoadingCourses(false);
      }
    };
    fetchCourses();
  }, []);

  // Drill of the Day Timer effect
  useEffect(() => {
    let interval = null;
    if (isDrillRunning && drillSeconds > 0) {
      interval = setInterval(() => {
        setDrillSeconds((prev) => prev - 1);
      }, 1000);
    } else if (drillSeconds === 0 && isDrillRunning) {
      setIsDrillRunning(false);
      setDrillCompleted(true);
      const newStreak = drillStreak + 1;
      setDrillStreak(newStreak);
      localStorage.setItem("drillStreak", newStreak.toString());
      toast.success("🔥 Drill Completed! +50 XP & Streak Extended!");
    }
    return () => clearInterval(interval);
  }, [isDrillRunning, drillSeconds, drillStreak]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/courses?search=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      navigate("/courses");
    }
  };

  const sports = [
    {
      id: "football",
      name: "Football",
      icon: "bi-dribbble",
      badge: "Most Popular",
      color: "#2563EB",
      description: "Master ball mastery, scanning, clinical finishing, and Premier League tactics.",
    },
    {
      id: "cricket",
      name: "Cricket",
      icon: "bi-bullseye",
      badge: "Trending",
      color: "#059669",
      description: "Solidify technical batting defence, power hitting torque, and swing/spin variations.",
    },
    {
      id: "basketball",
      name: "Basketball",
      icon: "bi-circle",
      badge: "High Intensity",
      color: "#EA580C",
      description: "Perfect crossover handles, rhythm shooting arcs, and dynamic perimeter defense.",
    },
    {
      id: "tennis",
      name: "Tennis",
      icon: "bi-circle-fill",
      badge: "Pro Level",
      color: "#D97706",
      description: "Develop heavy topspin forehands, kick serves, and lightning split-step footwork.",
    },
    {
      id: "swimming",
      name: "Swimming",
      icon: "bi-water",
      badge: "Olympic Form",
      color: "#0284C7",
      description: "Eliminate drag, refine early vertical forearm catch, and master all 4 competition strokes.",
    },
    {
      id: "tabletennis",
      name: "Table Tennis",
      icon: "bi-record-circle",
      badge: "Rapid Reflexes",
      color: "#7C3AED",
      description: "Dominate spin dynamics, disguised pendulum serves, and 3rd-ball rapid attacks.",
    },
  ];

  const coaches = [
    {
      name: "Coach Alex Ferguson",
      role: "UEFA Pro Football Director",
      sport: "Football",
      bio: "16+ years elite international coaching. Specializes in high-speed ball mastery and spatial scanning.",
      rating: "4.95",
      athletes: "4,800+",
      city: "London, UK",
    },
    {
      name: "Coach Rahul Dravid",
      role: "Master Batting & Multi-Sport Specialist",
      sport: "Cricket & Table Tennis",
      bio: "Legendary mentor focusing on flawless batting mechanics, power timing, and spin anticipation.",
      rating: "4.98",
      athletes: "6,200+",
      city: "Bangalore, India",
    },
    {
      name: "Coach Sarah Jenkins",
      role: "PTR Tennis Director & Aquatic Coach",
      sport: "Tennis & Swimming",
      bio: "Certified biomechanics expert training national competitors in kinetic serve power and EVF swim catch.",
      rating: "4.92",
      athletes: "3,500+",
      city: "Melbourne, Australia",
    },
  ];

  return (
    <div className="home">
      {/* HERO SECTION */}
      <section className="hero-section py-5 bg-light position-relative overflow-hidden">
        <div className="container py-lg-4">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="hero-content pe-lg-4">
                <div className="d-inline-flex align-items-center gap-2 bg-warning bg-opacity-10 text-dark px-3 py-2 rounded-pill mb-3 border border-warning border-opacity-25 shadow-sm">
                  <span className="live-pulse-dot"></span>
                  <span className="fw-semibold small">Premier Athletic Sports Platform</span>
                </div>
                <h1 className="display-4 fw-extrabold mb-3 text-dark lh-sm">
                  Elevate Your <span style={{ color: "#F9A826" }}>Athletic Game</span> With Pro Mastery
                </h1>
                <p className="lead text-secondary mb-4">
                  Train under international certified coaches with on-demand video masterclasses, technical drill breakdowns, and personalized performance feedback across 6 competitive sports disciplines.
                </p>

                {/* Hero Search Bar */}
                <form onSubmit={handleHeroSearch} className="mb-4">
                  <div className="p-1 bg-white rounded-pill shadow-sm border d-flex align-items-center">
                    <i className="bi bi-search text-muted ms-3 fs-5"></i>
                    <input
                      type="text"
                      className="form-control border-0 bg-transparent px-3 py-2 shadow-none"
                      placeholder="Search drills, sports, or techniques (e.g. Dribbling, Serve, Spin)..."
                      value={heroSearch}
                      onChange={(e) => setHeroSearch(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="btn btn-primary rounded-pill px-4 py-2 fw-semibold text-white d-flex align-items-center gap-2"
                    >
                      <span>Find Drill</span>
                      <i className="bi bi-arrow-right"></i>
                    </button>
                  </div>
                </form>

                {/* Quick Action Buttons */}
                <div className="d-flex flex-wrap gap-3 align-items-center">
                  <Link to="/courses?type=sports" className="text-decoration-none">
                    <button className="btn btn-primary btn-lg rounded-pill px-4 py-2 d-flex align-items-center shadow-sm border-0 fw-semibold">
                      <i className="bi bi-play-circle-fill me-2 fs-5"></i>
                      Explore Sports
                    </button>
                  </Link>
                  <Link to="/login" className="text-decoration-none">
                    <button className="btn btn-outline-dark btn-lg rounded-pill px-4 py-2 d-flex align-items-center shadow-sm fw-semibold">
                      <i className="bi bi-lightning-charge-fill text-warning me-2"></i>
                      1-Click Demo Login
                    </button>
                  </Link>
                </div>

                {/* Trust Badges */}
                <div className="d-flex align-items-center gap-4 mt-4 pt-2 text-muted small">
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    <span>Verified Pro Coaches</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    <span>HD Micro-Drills</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-check-circle-fill text-success"></i>
                    <span>Community Q&A</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6 mt-5 mt-lg-0">
              <div className="position-relative w-100 d-flex justify-content-center align-items-center">
                <div className="position-relative" style={{ zIndex: 2 }}>
                  <img
                    src={heroImage}
                    alt="sports training"
                    className="img-fluid rounded-4 shadow-lg position-relative"
                    style={{ zIndex: 2, maxHeight: "520px", objectFit: "cover" }}
                  />

                  {/* Floating Badges */}
                  <div className="position-absolute top-0 end-0 translate-middle-y me-n2 mt-4 d-none d-md-block" style={{ zIndex: 4 }}>
                    <div className="bg-white rounded-pill px-4 py-2 shadow-lg d-flex align-items-center border border-light">
                      <div className="bg-warning bg-opacity-10 p-2 rounded-circle me-3">
                        <i className="bi bi-trophy-fill text-warning fs-5"></i>
                      </div>
                      <div>
                        <span className="fw-bold d-block text-dark small">UEFA & Olympic Mentors</span>
                        <span className="text-muted" style={{ fontSize: "11px" }}>International standard</span>
                      </div>
                    </div>
                  </div>

                  <div className="position-absolute bottom-0 start-0 translate-middle-x ms-4 mb-4 d-none d-md-block" style={{ zIndex: 4 }}>
                    <div className="bg-white rounded-pill px-4 py-2 shadow-lg d-flex align-items-center border border-light">
                      <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-3">
                        <i className="bi bi-lightning-charge-fill text-primary fs-5"></i>
                      </div>
                      <div>
                        <span className="fw-bold d-block text-dark small">Active Agility Drills</span>
                        <span className="text-muted" style={{ fontSize: "11px" }}>Track daily progress</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Decorative background glow */}
                <div
                  className="position-absolute top-50 start-50 translate-middle rounded-circle bg-primary opacity-10"
                  style={{ width: "110%", paddingTop: "110%", zIndex: 1, filter: "blur(60px)" }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ATHLETIC TELEMETRY STATS BANNER */}
      <section className="py-4 bg-white border-bottom shadow-xs">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-6 col-md-3">
              <div className="p-3">
                <h3 className="fw-bold mb-1" style={{ color: "#2563EB" }}>15,000+</h3>
                <p className="text-muted small mb-0 fw-medium">Active Athletes</p>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3">
                <h3 className="fw-bold mb-1" style={{ color: "#059669" }}>6 Sports</h3>
                <p className="text-muted small mb-0 fw-medium">Dedicated Academies</p>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3">
                <h3 className="fw-bold mb-1" style={{ color: "#EA580C" }}>120+</h3>
                <p className="text-muted small mb-0 fw-medium">Technical Video Drills</p>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="p-3">
                <h3 className="fw-bold mb-1" style={{ color: "#D97706" }}>4.95 ★</h3>
                <p className="text-muted small mb-0 fw-medium">Verified Coach Rating</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE DRILL OF THE DAY CHALLENGE */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="card border-0 rounded-4 shadow-sm p-4 p-lg-5 overflow-hidden position-relative bg-white">
            <div className="row align-items-center g-4">
              <div className="col-lg-7">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <span className="badge bg-danger bg-opacity-10 text-danger px-3 py-1 rounded-pill small fw-bold">
                    <i className="bi bi-fire me-1"></i> Today's Pro Challenge
                  </span>
                  <span className="badge bg-warning bg-opacity-10 text-dark px-3 py-1 rounded-pill small fw-bold">
                    🔥 {drillStreak} Day Streak
                  </span>
                </div>
                <h3 className="fw-bold text-dark mb-2">
                  60-Second Agility Cone Weave & Rapid Ball Touches
                </h3>
                <p className="text-secondary mb-3">
                  Set up 4 cones in a line 1 meter apart. Sprint through in a figure-8 pattern while executing rapid inside-outside foot touches. Test your agility, foot speed, and balance!
                </p>

                <div className="d-flex flex-wrap align-items-center gap-3">
                  <div className="d-flex align-items-center gap-2 bg-light px-3 py-2 rounded-pill border">
                    <span className="text-muted small">Reps Completed:</span>
                    <button
                      className="btn btn-sm btn-outline-secondary rounded-circle px-2 py-0"
                      onClick={() => setDrillReps(Math.max(0, drillReps - 1))}
                    >
                      -
                    </button>
                    <span className="fw-bold fs-5 text-dark px-2">{drillReps}</span>
                    <button
                      className="btn btn-sm btn-outline-primary rounded-circle px-2 py-0"
                      onClick={() => setDrillReps(drillReps + 1)}
                    >
                      +
                    </button>
                  </div>

                  {drillCompleted && (
                    <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill">
                      <i className="bi bi-check2-circle me-1"></i> Completed Today!
                    </span>
                  )}
                </div>
              </div>

              <div className="col-lg-5 text-center">
                <div className="p-4 rounded-4 bg-light border shadow-xs d-inline-block w-100" style={{ maxWidth: "340px" }}>
                  <div className="text-muted small fw-semibold mb-1">CHALLENGE TIMER</div>
                  <div className="display-3 fw-bold text-dark font-monospace mb-3">
                    00:{drillSeconds < 10 ? `0${drillSeconds}` : drillSeconds}
                  </div>
                  <div className="d-flex justify-content-center gap-2">
                    {!isDrillRunning ? (
                      <button
                        className="btn btn-primary rounded-pill px-4 py-2 fw-semibold"
                        onClick={() => setIsDrillRunning(true)}
                        disabled={drillSeconds === 0}
                      >
                        <i className="bi bi-play-fill me-1"></i> Start Drill
                      </button>
                    ) : (
                      <button
                        className="btn btn-warning rounded-pill px-4 py-2 fw-semibold text-dark"
                        onClick={() => setIsDrillRunning(false)}
                      >
                        <i className="bi bi-pause-fill me-1"></i> Pause
                      </button>
                    )}
                    <button
                      className="btn btn-outline-secondary rounded-pill px-3 py-2"
                      onClick={() => {
                        setIsDrillRunning(false);
                        setDrillSeconds(60);
                      }}
                    >
                      <i className="bi bi-arrow-counterclockwise"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SPORTS DISCIPLINES SECTION */}
      <section className="sports-section py-5">
        <div className="container">
          <div className="text-center mb-5">
            <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill mb-2">
              <i className="bi bi-trophy-fill me-2"></i>
              Athletic Disciplines
            </span>
            <h2 className="display-6 fw-bold mb-3" style={{ color: "#2F327D" }}>
              Choose Your Sport
            </h2>
            <p className="lead text-secondary col-lg-8 mx-auto">
              Select your discipline to access curated curriculum levels, video analysis drills, and sport-specific training regimes.
            </p>
          </div>

          <div className="row g-4 justify-content-center">
            {sports.map((sport) => (
              <div key={sport.id} className="col-md-6 col-lg-4">
                <Link
                  to="/sports-details"
                  state={{
                    heading: `Master ${sport.name}`,
                    subheading: sport.description,
                    sport: sport.name,
                  }}
                  className="text-decoration-none"
                >
                  <div className="card h-100 border-0 shadow-sm rounded-4 p-4 hover-lift transition-all bg-white position-relative">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div
                        className="rounded-circle p-3 d-flex align-items-center justify-content-center"
                        style={{
                          backgroundColor: `${sport.color}15`,
                          width: "56px",
                          height: "56px",
                        }}
                      >
                        <i className={`bi ${sport.icon} fs-3`} style={{ color: sport.color }}></i>
                      </div>
                      <span className="badge bg-light text-secondary rounded-pill border small">
                        {sport.badge}
                      </span>
                    </div>

                    <h4 className="card-title fw-bold text-dark mb-2">{sport.name}</h4>
                    <p className="card-text text-secondary small mb-4 flex-grow-1">
                      {sport.description}
                    </p>

                    <div className="d-flex align-items-center justify-content-between pt-3 border-top">
                      <span className="text-primary fw-semibold small">View Academy</span>
                      <i className="bi bi-arrow-right text-primary"></i>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED MASTERCLASSES */}
      <section className="featured-courses-section py-5 bg-light">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-4">
            <div>
              <span className="badge bg-warning bg-opacity-10 text-dark px-3 py-2 rounded-pill mb-2 fw-semibold">
                <i className="bi bi-star-fill text-warning me-1"></i> Top Rated Masterclasses
              </span>
              <h2 className="display-6 fw-bold mb-1" style={{ color: "#2F327D" }}>
                Featured Sports Courses
              </h2>
              <p className="text-secondary mb-0">
                Dive straight into certified pro masterclasses with real match video drills.
              </p>
            </div>
            <Link
              to="/courses"
              className="btn btn-outline-primary rounded-pill px-4 py-2 fw-semibold mt-3 mt-md-0"
            >
              See All Courses ({courses.length}) <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          <div className="row g-4">
            {loadingCourses ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="text-muted mt-2">Loading athletic masterclasses...</p>
              </div>
            ) : courses.length > 0 ? (
              courses.slice(0, 4).map((course, index) => (
                <div key={course._id} className="col-md-6 col-lg-3">
                  <CourseItems
                    id={course._id}
                    title={course.courseTitle || course.title}
                    category={course.courseCategory || course.category}
                    instructor={course.teacherId?.username || course.teacherId?.firstname || "Pro Coach"}
                    duration={course.duration || "12 Hours"}
                    rating={4.9}
                    students={course.students || 1200}
                    level="All Levels"
                    img={courseImages[index % courseImages.length]}
                  />
                </div>
              ))
            ) : (
              <div className="text-center py-5">
                <p className="text-muted">No courses available right now.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* MEET OUR ELITE COACHES */}
      <section className="coaches-section py-5 bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill mb-2">
              <i className="bi bi-award-fill me-2"></i> World-Class Mentors
            </span>
            <h2 className="display-6 fw-bold mb-3" style={{ color: "#2F327D" }}>
              Meet Our Elite Coaches
            </h2>
            <p className="lead text-secondary col-lg-8 mx-auto">
              Learn from seasoned professionals who have competed, directed, and developed athletes on the international stage.
            </p>
          </div>

          <div className="row g-4">
            {coaches.map((coach, index) => (
              <div key={index} className="col-md-4">
                <div className="card h-100 border-0 shadow-sm rounded-4 p-4 text-center bg-light">
                  <div
                    className="rounded-circle overflow-hidden mx-auto mb-3 border border-3 border-white shadow-sm"
                    style={{ width: "96px", height: "96px" }}
                  >
                    <img
                      src={coachAvatar}
                      alt={coach.name}
                      className="w-100 h-100 object-fit-cover"
                    />
                  </div>
                  <h4 className="fw-bold mb-1 text-dark">{coach.name}</h4>
                  <p className="text-primary fw-medium small mb-2">{coach.role}</p>
                  <p className="text-muted small mb-3">{coach.bio}</p>

                  <div className="d-flex justify-content-center gap-3 py-2 border-top border-bottom mb-3 text-secondary small">
                    <div>
                      <span className="fw-bold text-dark d-block">⭐ {coach.rating}</span>
                      <span>Rating</span>
                    </div>
                    <div className="border-start ps-3">
                      <span className="fw-bold text-dark d-block">{coach.athletes}</span>
                      <span>Athletes</span>
                    </div>
                    <div className="border-start ps-3">
                      <span className="fw-bold text-dark d-block">{coach.city}</span>
                      <span>Location</span>
                    </div>
                  </div>

                  <div className="d-flex justify-content-center gap-2">
                    <Link to="/courses" className="btn btn-primary btn-sm rounded-pill px-3">
                      View Courses
                    </Link>
                    <Link to="/forum" className="btn btn-outline-secondary btn-sm rounded-pill px-3">
                      Ask in Forum
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRAINING FEATURES */}
      <section className="training-features py-5 bg-light">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill mb-3">
                <i className="bi bi-gear-wide-connected me-2"></i>
                Advanced Training Architecture
              </span>
              <h2 className="display-6 fw-bold mb-4" style={{ color: "#2F327D" }}>
                <span style={{ color: "#00CBB8" }}>Smart Training Tools</span>
                <br />Engineered For Athletes
              </h2>
              <p className="lead text-secondary mb-4">
                Access structured solo micro-drills, camera technique reviews, and performance analytics built specifically to translate practice directly into match day dominance.
              </p>
              <div className="features-list">
                <div className="feature-item d-flex align-items-center p-3 mb-3 bg-white rounded-4 shadow-sm">
                  <div className="feature-icon bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                    <i className="bi bi-calendar-check text-primary fs-4"></i>
                  </div>
                  <div>
                    <h5 className="mb-1 fw-bold">Daily Micro-Drill Regimes</h5>
                    <p className="mb-0 text-secondary small">Short 15-minute repeatable drills with clear rep goals</p>
                  </div>
                </div>
                <div className="feature-item d-flex align-items-center p-3 mb-3 bg-white rounded-4 shadow-sm">
                  <div className="feature-icon bg-success bg-opacity-10 p-3 rounded-circle me-3">
                    <i className="bi bi-camera-video text-success fs-4"></i>
                  </div>
                  <div>
                    <h5 className="mb-1 fw-bold">Stroke & Movement Breakdown</h5>
                    <p className="mb-0 text-secondary small">High frame-rate slow-motion coaching demonstrations</p>
                  </div>
                </div>
                <div className="feature-item d-flex align-items-center p-3 bg-white rounded-4 shadow-sm">
                  <div className="feature-icon bg-warning bg-opacity-10 p-3 rounded-circle me-3">
                    <i className="bi bi-chat-left-text text-warning fs-4"></i>
                  </div>
                  <div>
                    <h5 className="mb-1 fw-bold">Direct Coach Community Q&A</h5>
                    <p className="mb-0 text-secondary small">Ask technique questions and receive verified coach answers</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6 mt-5 mt-lg-0">
              <div className="position-relative w-100 d-flex justify-content-center align-items-center">
                <img
                  src={trainingFeaturesImg}
                  alt="Advanced training features"
                  className="img-fluid rounded-4 shadow-lg position-relative"
                  style={{ zIndex: 2, maxHeight: "480px", objectFit: "contain" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PERFORMANCE ANALYTICS */}
      <section className="performance-analytics py-5 bg-white">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6 mb-5 mb-lg-0">
              <div className="position-relative w-100 d-flex justify-content-center">
                <img
                  src={assesmentImg}
                  alt="Performance analytics dashboard"
                  className="img-fluid rounded-4 shadow-lg"
                  style={{ maxHeight: "440px", objectFit: "contain" }}
                />
              </div>
            </div>
            <div className="col-lg-6 ps-lg-5">
              <span className="badge bg-success bg-opacity-10 text-success px-3 py-2 rounded-pill mb-3">
                <i className="bi bi-graph-up me-2"></i>
                Athlete Telemetry
              </span>
              <h2 className="display-6 fw-bold mb-4">
                <span className="text-primary">Performance</span> Tracking & Milestones
              </h2>
              <p className="lead text-secondary mb-4">
                Log completed drills, assess your physical readiness, track stamina benchmarks, and earn official Learn2Play sports certificates as you level up.
              </p>
              <div className="row g-3 mb-4">
                <div className="col-sm-6">
                  <div className="p-3 bg-light rounded-3">
                    <h6 className="fw-bold mb-1 text-dark">
                      <i className="bi bi-clock-history text-primary me-2"></i> Practice Time
                    </h6>
                    <p className="text-muted small mb-0">Track total hours invested per sport</p>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="p-3 bg-light rounded-3">
                    <h6 className="fw-bold mb-1 text-dark">
                      <i className="bi bi-check2-all text-success me-2"></i> Drill Completion
                    </h6>
                    <p className="text-muted small mb-0">Verify mastery over key milestones</p>
                  </div>
                </div>
              </div>
              <Link to="/courses" className="text-decoration-none">
                <button className="btn btn-primary rounded-pill px-4 py-2 fw-semibold">
                  Start Training Today
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
