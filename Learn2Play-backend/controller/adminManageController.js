const mongoose = require("mongoose");
const httpStatusCode = require("../constant/httpStatusCode");
const UserModel = require("../models/userModel");
const TeacherModel = require("../models/teacherModel");
const CourseModel = require("../models/courseModel");
const ForumModel = require("../models/forumModel");
const ReviewModel = require("../models/reviewModel");

const MODELS = { player: UserModel, mentor: TeacherModel };
const STATUSES = ["pending", "approved", "suspended"];

// GET /admin/accounts?kind=player|mentor&status=pending
const ListAccounts = async (req, res) => {
  try {
    const Model = MODELS[req.query.kind];
    if (!Model) return res.status(400).json({ success: false, message: "kind must be player or mentor" });
    const filter = {};
    if (STATUSES.includes(req.query.status)) filter.status = req.query.status;
    const rows = await Model.find(filter).sort({ createdAt: -1 });
    return res.status(httpStatusCode.OK).json({ success: true, data: rows });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /admin/accounts/:kind/:id { status }
const SetAccountStatus = async (req, res) => {
  try {
    const Model = MODELS[req.params.kind];
    const { status } = req.body;
    if (!Model || !STATUSES.includes(status) || !mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid request" });
    }
    const doc = await Model.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!doc) return res.status(404).json({ success: false, message: "Account not found" });
    return res.status(httpStatusCode.OK).json({ success: true, data: doc });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /admin/stats -> headline numbers for the admin dashboard
const PlatformStats = async (_req, res) => {
  try {
    const [players, mentors, pendingMentors, pendingPlayers, courses, questions, reviews, enrollAgg] =
      await Promise.all([
        UserModel.countDocuments(),
        TeacherModel.countDocuments(),
        TeacherModel.countDocuments({ status: "pending" }),
        UserModel.countDocuments({ status: "pending" }),
        CourseModel.countDocuments(),
        ForumModel.countDocuments(),
        ReviewModel.countDocuments(),
        UserModel.aggregate([{ $project: { n: { $size: { $ifNull: ["$enrolledCourses", []] } } } }, { $group: { _id: null, total: { $sum: "$n" } } }]),
      ]);
    const byCategory = await CourseModel.aggregate([
      { $group: { _id: "$courseCategory", courses: { $sum: 1 } } },
      { $sort: { courses: -1 } },
    ]);
    return res.status(httpStatusCode.OK).json({
      success: true,
      data: {
        players,
        mentors,
        pendingMentors,
        pendingPlayers,
        courses,
        forumQuestions: questions,
        reviews,
        enrollments: enrollAgg[0] ? enrollAgg[0].total : 0,
        coursesByCategory: byCategory.map((c) => ({ category: c._id || "Uncategorised", courses: c.courses })),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { ListAccounts, SetAccountStatus, PlatformStats };
