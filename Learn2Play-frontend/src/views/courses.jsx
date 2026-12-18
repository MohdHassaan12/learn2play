import { API_URL } from "../config";
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import CourseCategoryItem from "../components/courseCategoryItem";
import CourseItems from "../components/courseItem";
import ProgressCourseItem from "../components/progressCourseItem";
import courseImg1 from "../assets/images/courseImg.png";
import courseImg2 from "../assets/images/blog-list-item-1.png";
import courseImg3 from "../assets/images/blog-list-item-2.png";
import courseImg4 from "../assets/images/blog-list-item-3.png";

// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { Autoplay, Pagination } from "swiper/modules";

const Courses = ({ type = "all" }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courseList, setCourseList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active filters
  const [selectedSport, setSelectedSport] = useState(searchParams.get("sport") || "");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedLevel, setSelectedLevel] = useState("all");

  const courseImgArr = [courseImg1, courseImg2, courseImg3, courseImg4];

  const sportsCategories = [
    { id: "all", name: "All Sports", icon: "bi-trophy", count: 6 },
    { id: "football", name: "Football", icon: "bi-dribbble", count: 1 },
    { id: "cricket", name: "Cricket", icon: "bi-bullseye", count: 1 },
    { id: "basketball", name: "Basketball", icon: "bi-circle", count: 1 },
    { id: "tennis", name: "Tennis", icon: "bi-circle-fill", count: 1 },
    { id: "swimming", name: "Swimming", icon: "bi-water", count: 1 },
    { id: "tabletennis", name: "Table Tennis", icon: "bi-record-circle", count: 1 },
  ];

  const trainingPillars = [
    {
      name: "Ball Mastery & Scanning",
      iconName: "dribbble",
      iconColor: "#2563EB",
      iconBgColor: "rgba(37,99,235,0.15)",
      details: "Explosive first touch and 360-degree vision under high pressure",
    },
    {
      name: "Batting & Bowling Power",
      iconName: "bullseye",
      iconColor: "#059669",
      iconBgColor: "rgba(5,150,105,0.15)",
      details: "Weight transfer drives, seam rotation, and modern power hitting",
    },
    {
      name: "Shooting Form & Handles",
      iconName: "circle",
      iconColor: "#EA580C",
      iconBgColor: "rgba(234,88,12,0.15)",
      details: "Crossover footwork, high arc releases, and perimeter lockdown",
    },
    {
      name: "Kinetic Serves & Topspin",
      iconName: "circle-fill",
      iconColor: "#D97706",
      iconBgColor: "rgba(217,119,6,0.15)",
      details: "Full body rotational torque, kick serves, and split-step agility",
    },
    {
      name: "Hydrodynamic EVF Catch",
      iconName: "water",
      iconColor: "#0284C7",
      iconBgColor: "rgba(2,132,199,0.15)",
      details: "Early vertical forearm pull, streamline turns, and 4-stroke rhythm",
    },
    {
      name: "Spin Loops & Rapid Reflex",
      iconName: "record-circle",
      iconColor: "#7C3AED",
      iconBgColor: "rgba(124,58,237,0.15)",
      details: "Deceptive pendulum serves, backspin brush contact, and 3rd ball attacks",
    },
    {
      name: "High-Performance Aerobics",
      iconName: "heart-pulse-fill",
      iconColor: "#EF4444",
      iconBgColor: "rgba(239,68,68,0.15)",
      details: "Match endurance, sprint intervals, and rotational core stability",
    },
    {
      name: "Tactical Match IQ",
      iconName: "diagram-3-fill",
      iconColor: "#0F766E",
      iconBgColor: "rgba(15,118,110,0.15)",
      details: "Spatial positioning, game flow management, and winning clutch points",
    },
  ];

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/view-courses`
      );
      if (response.status === 200 && response.data.data) {
        setCourseList(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.error("Failed to load athletic courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    const sportParam = searchParams.get("sport");
    const searchParam = searchParams.get("search");
    if (sportParam) setSelectedSport(sportParam);
    if (searchParam) setSearchQuery(searchParam);
  }, [searchParams]);

  const handleSportPillClick = (sportId) => {
    if (sportId === "all") {
      setSelectedSport("");
      setSearchParams((prev) => {
        prev.delete("sport");
        return prev;
      });
    } else {
      setSelectedSport(sportId);
      setSearchParams((prev) => {
        prev.set("sport", sportId);
        return prev;
      });
    }
  };

  // Filter courses locally based on search, sport pill, and level
  const filteredCourses = courseList.filter((course) => {
    const title = (course.courseTitle || course.title || "").toLowerCase();
    const category = (course.courseCategory || course.category || "").toLowerCase();
    const about = (course.aboutCourse || "").toLowerCase();
    const query = searchQuery.toLowerCase().trim();

    // Sport filter
    if (selectedSport && selectedSport !== "all") {
      const normalizedSport = selectedSport.toLowerCase().replace(/\s+/g, "");
      const normalizedCategory = category.replace(/\s+/g, "");
      if (!normalizedCategory.includes(normalizedSport)) {
        return false;
      }
    }

    // Search query filter
    if (query) {
      const matchesTitle = title.includes(query);
      const matchesCat = category.includes(query);
      const matchesAbout = about.includes(query);
      const matchesTags = Array.isArray(course.tagItems) &&
        course.tagItems.some((t) => t.toLowerCase().includes(query));
      if (!matchesTitle && !matchesCat && !matchesAbout && !matchesTags) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="courses-page container my-5 py-3">
      {/* HEADER SECTION */}
      <div className="text-center mb-5">
        <span className="badge bg-warning bg-opacity-10 text-dark px-3 py-2 rounded-pill mb-2 fw-semibold">
          <i className="bi bi-trophy-fill text-warning me-1"></i> Pro Masterclasses
        </span>
        <h1 className="display-5 fw-bold text-dark mb-2">
          {selectedSport
            ? `${selectedSport.charAt(0).toUpperCase() + selectedSport.slice(1)} Training Academy`
            : "Athletic Training Masterclasses"}
        </h1>
        <p className="lead text-secondary col-lg-8 mx-auto">
          Master any sport with step-by-step video lessons, solo practice drills, and direct feedback from world-class international coaches.
        </p>

        {/* SEARCH AND FILTER BAR */}
        <div className="row justify-content-center mt-4">
          <div className="col-lg-8">
            <div className="p-1 bg-white rounded-pill shadow-sm border d-flex align-items-center">
              <i className="bi bi-search text-muted ms-3 fs-5"></i>
              <input
                type="text"
                className="form-control border-0 bg-transparent px-3 py-2 shadow-none"
                placeholder="Search by technique, drill name, or coach (e.g. Dribbling, Serve, Spin)..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchParams((prev) => {
                    if (e.target.value) prev.set("search", e.target.value);
                    else prev.delete("search");
                    return prev;
                  });
                }}
              />
              {searchQuery && (
                <button
                  className="btn btn-link text-muted me-2"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchParams((prev) => {
                      prev.delete("search");
                      return prev;
                    });
                  }}
                >
                  <i className="bi bi-x-circle-fill"></i>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* SPORT FILTER PILLS */}
        <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
          {sportsCategories.map((cat) => {
            const isActive =
              cat.id === "all" ? !selectedSport : selectedSport.toLowerCase().replace(/\s+/g, "") === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`btn rounded-pill px-3 py-2 fw-medium d-flex align-items-center gap-2 transition-all ${
                  isActive
                    ? "btn-primary text-white shadow-sm"
                    : "btn-light text-secondary border"
                }`}
                onClick={() => handleSportPillClick(cat.id)}
              >
                <i className={`bi ${cat.icon}`}></i>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ACTIVE COURSES SWIPER HIGHLIGHT */}
      <div className="mb-5 p-4 rounded-4 bg-light border">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold text-dark m-0">
            <i className="bi bi-lightning-fill text-warning me-2"></i>
            Daily Drill Progressions
          </h5>
          <span className="badge bg-white text-secondary border rounded-pill px-3 py-2">
            Solo Micro-Drills
          </span>
        </div>
        <Swiper
          slidesPerView={3}
          spaceBetween={24}
          loop={true}
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
          }}
          pagination={{
            clickable: true,
          }}
          modules={[Autoplay, Pagination]}
          breakpoints={{
            0: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="pb-4"
        >
          <SwiperSlide>
            <ProgressCourseItem
              title="First Touch & Spatial Scanning"
              category="Football"
              progress={80}
              nextLesson="High-Pressure Wall Rebounds"
            />
          </SwiperSlide>
          <SwiperSlide>
            <ProgressCourseItem
              title="Weight Transfer & Front Foot Drives"
              category="Cricket"
              progress={65}
              nextLesson="Playing In-Swing & Seam Movement"
            />
          </SwiperSlide>
          <SwiperSlide>
            <ProgressCourseItem
              title="Crossover Handles & Step-Backs"
              category="Basketball"
              progress={50}
              nextLesson="Perimeter Lockdown Footwork"
            />
          </SwiperSlide>
          <SwiperSlide>
            <ProgressCourseItem
              title="Kinetic Chain Serve Pronation"
              category="Tennis"
              progress={70}
              nextLesson="Heavy Topspin Baseline Drills"
            />
          </SwiperSlide>
        </Swiper>
      </div>

      {/* MAIN COURSE CATALOG GRID */}
      <div className="catalog-section mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h4 className="fw-bold text-dark mb-1">
              Available Masterclasses
              <span className="text-muted fs-6 ms-2">({filteredCourses.length})</span>
            </h4>
            <p className="text-secondary small mb-0">
              {selectedSport
                ? `Showing masterclasses for ${selectedSport}`
                : "All verified sports masterclasses with curriculum breakdowns"}
            </p>
          </div>
          {selectedSport && (
            <button
              className="btn btn-outline-secondary btn-sm rounded-pill"
              onClick={() => handleSportPillClick("all")}
            >
              Clear Filter
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="text-muted mt-2">Loading courses...</p>
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className="row g-4">
            {filteredCourses.map((course, index) => (
              <div key={course._id} className="col-12 col-md-6 col-lg-4">
                <CourseItems
                  id={course._id}
                  title={course.courseTitle || course.title}
                  category={course.courseCategory || course.category}
                  instructor={
                    course.teacherId?.username ||
                    course.teacherId?.firstname ||
                    course.instructor ||
                    "Pro Coach"
                  }
                  duration={course.duration || "12 Hours"}
                  rating={4.9}
                  students={course.students || 1200}
                  level="All Levels"
                  img={courseImgArr[index % courseImgArr.length]}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-5 bg-light rounded-4 border">
            <i className="bi bi-search fs-1 text-muted mb-3 d-block"></i>
            <h5 className="fw-bold text-dark">No courses match your search</h5>
            <p className="text-muted small">
              Try adjusting your search terms or select "All Sports".
            </p>
            <button
              className="btn btn-primary rounded-pill px-4"
              onClick={() => {
                setSearchQuery("");
                setSelectedSport("");
                setSearchParams({});
              }}
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* TRAINING PILLARS CATEGORIES */}
      <div className="training-pillars-section mt-5 pt-4 border-top">
        <div className="text-center mb-4">
          <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill mb-2">
            Skill Disciplines
          </span>
          <h3 className="fw-bold text-dark">Core Athletic Training Pillars</h3>
          <p className="text-secondary small col-lg-7 mx-auto">
            Our masterclasses are engineered around 8 fundamental pillars that transform casual players into tournament competitors.
          </p>
        </div>

        <div className="row g-3">
          {trainingPillars.map((pillar, index) => (
            <div key={index} className="col-12 col-sm-6 col-lg-3">
              <CourseCategoryItem
                name={pillar.name}
                iconName={pillar.iconName}
                iconColor={pillar.iconColor}
                iconBgColor={pillar.iconBgColor}
                details={pillar.details}
              />
            </div>
          ))}
        </div>
      </div>

      {/* COACHING CALL TO ACTION */}
      <div className="mt-5 pt-4">
        <div
          className="card p-4 p-md-5 rounded-4 text-center text-white border-0 shadow-lg"
          style={{
            background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
          }}
        >
          <div className="col-lg-8 mx-auto">
            <span className="badge bg-warning text-dark px-3 py-2 rounded-pill mb-3 fw-bold">
              ⚡ Global Remote Sports Coaching
            </span>
            <h3 className="fw-bold mb-3">
              Train Anywhere, Excel Everywhere — Elite Sports Instruction Without Boundaries
            </h3>
            <p className="text-white-50 mb-4">
              Learn2Play eliminates geographical barriers to premier athletic coaching. Get certified video drill breakdowns, practice routines you can run on any local pitch or turf, and direct feedback from pro mentors.
            </p>
            <div className="d-flex justify-content-center gap-3">
              <Link to="/register" className="btn btn-primary rounded-pill px-4 py-2 fw-semibold">
                Join As Athlete Free
              </Link>
              <Link to="/forum" className="btn btn-outline-light rounded-pill px-4 py-2 fw-semibold">
                Explore Community Forum
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Courses;
