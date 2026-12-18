import React from "react";
import { Link } from "react-router-dom";
import courseImg from "../assets/images/courseImg.png";
import InstructorImg from "../assets/images/instructor-image-course.png";

const getSportBadgeStyle = (category = "") => {
  const cat = category.toLowerCase();
  if (cat.includes("foot")) return { bg: "rgba(16, 185, 129, 0.12)", color: "#059669", icon: "bi-dribbble" };
  if (cat.includes("crick")) return { bg: "rgba(245, 158, 11, 0.12)", color: "#d97706", icon: "bi-bullseye" };
  if (cat.includes("basket")) return { bg: "rgba(249, 115, 22, 0.12)", color: "#ea580c", icon: "bi-circle" };
  if (cat.includes("tenni")) return { bg: "rgba(6, 182, 212, 0.12)", color: "#0891b2", icon: "bi-circle-fill" };
  if (cat.includes("swim")) return { bg: "rgba(59, 130, 246, 0.12)", color: "#2563eb", icon: "bi-water" };
  if (cat.includes("table")) return { bg: "rgba(168, 85, 247, 0.12)", color: "#7c3aed", icon: "bi-record-circle" };
  return { bg: "rgba(13, 148, 136, 0.12)", color: "#0d9488", icon: "bi-trophy" };
};

const CourseItems = ({
  id,
  img,
  category = "Sports",
  title = "Sport Training Masterclass",
  instructor = "Head Coach",
  duration = "8 Weeks",
  description,
  rating = 4.9,
  students = 420,
  level = "All Levels"
}) => {
  const badge = getSportBadgeStyle(category);
  const targetLink = id ? `/course-details/${id}` : "/courses";

  return (
    <div className="course-item h-100">
      <Link to={targetLink} className="text-decoration-none h-100 d-block">
        <div className="card h-100 sport-course-card border-0">
          {/* Course Image and Level Badge */}
          <div className="position-relative overflow-hidden" style={{ height: "200px" }}>
            <img
              src={img || courseImg}
              alt={title}
              className="card-img-top w-100 h-100"
              style={{ objectFit: "cover", transition: "transform 0.4s ease" }}
              loading="lazy"
            />
            <div className="course-overlay d-flex align-items-center justify-content-center">
              <span className="btn btn-light btn-sm fw-semibold rounded-pill px-3 py-2 shadow-sm">
                <i className="bi bi-play-circle-fill me-1 text-primary"></i>
                Preview Drills
              </span>
            </div>
            <div className="position-absolute top-0 end-0 m-3">
              <span className="badge bg-dark bg-opacity-75 text-white px-3 py-2 rounded-pill fw-medium backdrop-blur">
                {level}
              </span>
            </div>
          </div>

          {/* Course Details */}
          <div className="card-body d-flex flex-column p-4">
            {/* Category and Duration */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span
                className="badge d-flex align-items-center px-3 py-2 rounded-pill fw-semibold"
                style={{ backgroundColor: badge.bg, color: badge.color }}
              >
                <i className={`bi ${badge.icon} me-2`}></i>
                {category}
              </span>
              <span className="badge bg-light text-secondary d-flex align-items-center px-3 py-2 rounded-pill">
                <i className="bi bi-stopwatch me-1"></i>
                {duration}
              </span>
            </div>

            {/* Title and Description */}
            <h5 className="card-title h6 fw-bold mb-2 text-dark lh-base" style={{ minHeight: "2.8rem" }}>
              {title}
            </h5>
            <p className="card-text text-secondary small flex-grow-1 mb-4" style={{ lineClamp: 2, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {description || "Master technique, game intelligence, and high-intensity match conditioning."}
            </p>

            {/* Instructor and Enrollment */}
            <div className="mt-auto pt-3 border-top border-light">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex align-items-center">
                  <img
                    src={InstructorImg}
                    alt={instructor}
                    className="rounded-circle shadow-sm me-2"
                    width="36"
                    height="36"
                    style={{ objectFit: "cover" }}
                  />
                  <div>
                    <span className="d-block fw-semibold text-dark small">{instructor}</span>
                    <span className="text-muted" style={{ fontSize: "0.75rem" }}>Certified Coach</span>
                  </div>
                </div>
                <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-semibold">
                  Free Access
                </span>
              </div>

              {/* Rating and Students */}
              <div className="d-flex justify-content-between align-items-center small text-secondary">
                <div className="d-flex align-items-center">
                  <i className="bi bi-star-fill text-warning me-1"></i>
                  <span className="fw-bold text-dark">{rating}</span>
                  <span className="text-muted ms-1">(120+ reviews)</span>
                </div>
                <div className="d-flex align-items-center">
                  <i className="bi bi-people me-1"></i>
                  <span>{students} Athletes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default CourseItems;
