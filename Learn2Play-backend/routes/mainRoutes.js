const express = require("express");
const Router = express.Router();
const { register, login, ViewAdminDetails } = require("../controller/adminController");
const {
  registerUser,
  loginUser,
  ViewUsers,
  ViewStudentDetails,
  UpdateStudentDetails,
} = require("../controller/userController");
const { verifyToken, verifyTokenNew, requireRole } = require("../middleware/authMiddleware");
const { ForgotPassword, ResetPassword } = require("../controller/authController");
const { ListSports, GetSport } = require("../controller/sportController");
const {
  MyProgress,
  SetModuleComplete,
  MentorStudentsProgress,
  GiveFeedback,
  AddPracticeLog,
  ListPracticeLogs,
  DeletePracticeLog,
} = require("../controller/progressController");
const { ListAccounts, SetAccountStatus, PlatformStats } = require("../controller/adminManageController");
const videoUpload = require("../middleware/videoUpload");
const AI = require("../controller/aiController");
const {
  ViewTeacherDetails,
  UpdateTeacherDetails,
} = require("../controller/teacherController");
const upload = require("../middleware/multerMiddleware");
const {
  AddCourse,
  ViewCourses,
  ViewPublishCourseByTeacher,
  ViewCourseDetailByID,
  EnrolledCourseByStudentId,
  ViewEnrolledStudentId,
} = require("../controller/courseController");
const {
  AddWishlist,
  ViewWishlistDetails,
} = require("../controller/wishlistController");
const {
  AddReview,
  ViewReviewListByCourseId,
  ViewReviewListByStudentId,
  EditReviewStudentId,
  DeleteReviewStudentId,
  IsReviewedByStudentIdCourseId,
} = require("../controller/reviewController");
const {
  AddQuestion,
  ViewForumQuestionList,
  ViewForumWithQuestionId,
  AddForumAnswer,
  ViewForumQuestionListWithStudentId,
  UpdateQuestion,
  DeleteQuestion,
  ViewAnswerWithStudentId,
  UpdateAnswerWithStudentId,
  DeleteAnswerStudentID,
} = require("../controller/forumController");

Router.post("/register", register);
Router.post("/login", login);

Router.post("/user-Register", registerUser);
Router.post("/user-Login", loginUser);
Router.get("/view-Users", verifyToken, requireRole("admin"), ViewUsers);

//teacher routes
Router.post("/view-teacher-details", verifyToken, ViewTeacherDetails);
Router.post("/update-teacher-details", verifyToken, UpdateTeacherDetails);

//student routes
Router.post("/view-student-details", verifyToken, ViewStudentDetails);
Router.post(
  "/update-student-details",
  verifyTokenNew,
  upload.single("profileImage"),
  UpdateStudentDetails
);


//admin routes
Router.post("/view-admin-details", verifyToken, ViewAdminDetails);

//upload the profile image
// (removed /upload-profile: it had no handler and left requests hanging; profile images upload through /update-student-details)

//course routes
Router.post("/add-course", verifyToken, AddCourse);
Router.get("/view-courses", ViewCourses);
Router.get("/courses/:courseId", ViewCourseDetailByID);
Router.post(
  "/view-course-teacher-publish",
  verifyToken,
  ViewPublishCourseByTeacher
);
Router.post("/view-courseDetails-ById", ViewCourseDetailByID);

//wishlist routes
Router.post("/add-wishlist", verifyToken, AddWishlist);
Router.post("/view-wishlist", verifyToken, ViewWishlistDetails);

//enrolled course by student routes
Router.post("/add-enrolled", verifyToken, EnrolledCourseByStudentId);
Router.post("/view-enrolled-by-studentID", verifyToken, ViewEnrolledStudentId);

//reviews routes
Router.post("/add-review", verifyTokenNew, AddReview);
Router.post("/view-Review-courseId", ViewReviewListByCourseId);
Router.post(
  "/view-Review-list-studentId",
  verifyToken,
  ViewReviewListByStudentId
);
Router.post("/edit-review-studentId", verifyTokenNew, EditReviewStudentId);
Router.post("/delete-review-studentId", verifyTokenNew, DeleteReviewStudentId);
Router.post(
  "/isReviewed-studentId-courseId",
  verifyTokenNew,
  IsReviewedByStudentIdCourseId
);

//Forum routes
Router.post("/add-question", verifyTokenNew, AddQuestion);
Router.post("/view-Forum-QuestionList", ViewForumQuestionList);
Router.post("/view-forum-question-id", ViewForumWithQuestionId);
Router.post("/add-forum-answer", verifyTokenNew, AddForumAnswer);
Router.post(
  "/view-Forum-QuestionList-studentId",
  verifyToken,
  ViewForumQuestionListWithStudentId
);
Router.post("/update-question", verifyTokenNew, UpdateQuestion);
Router.post('/delete-question',verifyTokenNew,DeleteQuestion);
Router.post('/view-answerList-studentId',verifyTokenNew,ViewAnswerWithStudentId);
Router.post('/update-answer-studentId',verifyTokenNew,UpdateAnswerWithStudentId);
Router.post('/delete-answer-studentId',verifyTokenNew,DeleteAnswerStudentID);

//password reset (email OTP)
Router.post("/auth/forgot-password", ForgotPassword);
Router.post("/auth/reset-password", ResetPassword);

//sports
Router.get("/sports", ListSports);
Router.get("/sports/:slug", GetSport);

//progress tracking and practice logs (athletes)
Router.get("/progress", verifyToken, requireRole("student"), MyProgress);
Router.post("/progress/:courseId/modules/:moduleId", verifyToken, requireRole("student"), SetModuleComplete);
Router.get("/practice-logs", verifyToken, requireRole("student"), ListPracticeLogs);
Router.post("/practice-logs", verifyToken, requireRole("student"), AddPracticeLog);
Router.delete("/practice-logs/:id", verifyToken, requireRole("student"), DeletePracticeLog);

//mentor: athlete progress and feedback
Router.get("/teacher/students-progress", verifyToken, requireRole("teacher"), MentorStudentsProgress);
Router.post("/teacher/feedback", verifyToken, requireRole("teacher"), GiveFeedback);

//admin: approvals and analytics
Router.get("/admin/stats", verifyToken, requireRole("admin"), PlatformStats);
Router.get("/admin/accounts", verifyToken, requireRole("admin"), ListAccounts);
Router.patch("/admin/accounts/:kind/:id", verifyToken, requireRole("admin"), SetAccountStatus);

//AI: video technique analysis, coach, recommendations
const uploadVideo = (req, res, next) =>
  videoUpload.single("video")(req, res, (err) =>
    err ? res.status(400).json({ success: false, message: err.code === "LIMIT_FILE_SIZE" ? "Video is too large" : err.message }) : next()
  );
Router.get("/ai/health", AI.AiHealth);
Router.post("/ai/analyses", verifyToken, requireRole("student"), uploadVideo, AI.CreateAnalysis);
Router.get("/ai/analyses", verifyToken, requireRole("student"), AI.ListMyAnalyses);
Router.get("/ai/analyses/:id", verifyToken, AI.GetAnalysis);
Router.delete("/ai/analyses/:id", verifyToken, requireRole("student"), AI.DeleteAnalysis);
Router.post("/ai/analyses/:id/comments", verifyToken, requireRole("teacher"), AI.CommentOnAnalysis);
Router.get("/teacher/analyses", verifyToken, requireRole("teacher"), AI.MentorAnalyses);
Router.post("/ai/coach", verifyToken, requireRole("student"), AI.CoachChat);
Router.get("/ai/recommendations", verifyToken, requireRole("student"), AI.Recommendations);

module.exports = Router;
