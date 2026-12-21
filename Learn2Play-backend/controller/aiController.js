const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const VideoAnalysis = require("../models/videoAnalysisModel");
const CourseModel = require("../models/courseModel");
const UserModel = require("../models/userModel");
const ai = require("../services/aiClient");

const VIDEO_DIR = path.join(__dirname, "..", "uploads", "videos");
const fail = (res, e) => res.status(e.status && e.status < 600 ? e.status : 500).json({ success: false, message: e.message });

// POST /ai/analyses (multipart: video, sport, drill, kickingFoot)
// Saves the video, answers straight away, and runs the analysis in the background.
const CreateAnalysis = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Attach a video" });
    const { sport = "football", drill = "shot" } = req.body;
    const kickingFoot = ["left", "right"].includes(req.body.kickingFoot) ? req.body.kickingFoot : null;
    const doc = await VideoAnalysis.create({ student: req.user._id, sport, drill, kickingFoot, videoFile: req.file.filename });
    res.status(202).json({ success: true, data: doc });

    try {
      const result = await ai.analyzeVideo(req.file.path, { sport, drill, kickingFoot });
      await VideoAnalysis.updateOne({ _id: doc._id }, { status: "done", result });
    } catch (e) {
      await VideoAnalysis.updateOne({ _id: doc._id }, { status: "failed", error: e.message });
    }
  } catch (e) {
    if (!res.headersSent) fail(res, e);
  }
};

// GET /ai/analyses -> athlete's own analyses (without heavy key-frame images)
const ListMyAnalyses = async (req, res) => {
  try {
    const rows = await VideoAnalysis.find({ student: req.user._id })
      .sort({ createdAt: -1 })
      .select("-result.keyframes -result.series")
      .lean();
    res.json({ success: true, data: rows });
  } catch (e) {
    fail(res, e);
  }
};

async function canSee(user, analysis) {
  if (user.role === "admin") return true;
  if (user.role === "student") return String(analysis.student) === String(user._id);
  if (user.role === "teacher") {
    const courseIds = (await CourseModel.find({ teacherId: user._id }).select("_id").lean()).map((c) => c._id);
    return Boolean(await UserModel.exists({ _id: analysis.student, enrolledCourses: { $in: courseIds } }));
  }
  return false;
}

// GET /ai/analyses/:id
const GetAnalysis = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid id" });
    const a = await VideoAnalysis.findById(req.params.id)
      .populate("student", "firstname lastname username")
      .populate("mentorComments.teacher", "firstname lastname")
      .lean();
    if (!a || !(await canSee(req.user, { student: a.student._id }))) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, data: a });
  } catch (e) {
    fail(res, e);
  }
};

// DELETE /ai/analyses/:id (athlete)
const DeleteAnalysis = async (req, res) => {
  try {
    const a = await VideoAnalysis.findOneAndDelete({ _id: req.params.id, student: req.user._id });
    if (!a) return res.status(404).json({ success: false, message: "Not found" });
    fs.promises.unlink(path.join(VIDEO_DIR, a.videoFile)).catch(() => {});
    res.json({ success: true });
  } catch (e) {
    fail(res, e);
  }
};

// GET /teacher/analyses -> analyses by athletes enrolled in the mentor's courses
const MentorAnalyses = async (req, res) => {
  try {
    const courseIds = (await CourseModel.find({ teacherId: req.user._id }).select("_id").lean()).map((c) => c._id);
    const students = (await UserModel.find({ enrolledCourses: { $in: courseIds } }).select("_id").lean()).map((s) => s._id);
    const rows = await VideoAnalysis.find({ student: { $in: students }, status: "done" })
      .sort({ createdAt: -1 })
      .limit(50)
      .select("-result.keyframes -result.series")
      .populate("student", "firstname lastname username")
      .lean();
    res.json({ success: true, data: rows });
  } catch (e) {
    fail(res, e);
  }
};

// POST /ai/analyses/:id/comments { message } (mentor)
const CommentOnAnalysis = async (req, res) => {
  try {
    const message = String(req.body.message || "").trim();
    if (!message) return res.status(400).json({ success: false, message: "Comment is empty" });
    const a = await VideoAnalysis.findById(req.params.id).lean();
    if (!a || !(await canSee(req.user, a))) return res.status(404).json({ success: false, message: "Not found" });
    await VideoAnalysis.updateOne({ _id: a._id }, { $push: { mentorComments: { teacher: req.user._id, message: message.slice(0, 2000) } } });
    res.status(201).json({ success: true });
  } catch (e) {
    fail(res, e);
  }
};

// Simple per-user limit on coach messages to keep API costs predictable.
const coachUsage = new Map();
const COACH_LIMIT = Number(process.env.COACH_MESSAGES_PER_HOUR) || 30;

// POST /ai/coach { message, history }
const CoachChat = async (req, res) => {
  try {
    const message = String(req.body.message || "").trim();
    if (!message) return res.status(400).json({ success: false, message: "Ask the coach something" });
    const now = Date.now();
    const recent = (coachUsage.get(String(req.user._id)) || []).filter((t) => now - t < 3600e3);
    if (recent.length >= COACH_LIMIT) return res.status(429).json({ success: false, message: "You've reached the coach's hourly limit. Try again later." });
    coachUsage.set(String(req.user._id), [...recent, now]);
    const history = Array.isArray(req.body.history) ? req.body.history.slice(-12) : [];
    const data = await ai.coachChat(String(req.user._id), message.slice(0, 2000), history);
    res.json({ success: true, data });
  } catch (e) {
    fail(res, e);
  }
};

// GET /ai/recommendations
const Recommendations = async (req, res) => {
  try {
    res.json({ success: true, data: await ai.recommendations(String(req.user._id)) });
  } catch (e) {
    fail(res, e);
  }
};

const AiHealth = async (_req, res) => {
  try {
    res.json({ success: true, data: await ai.health() });
  } catch (e) {
    fail(res, e);
  }
};

module.exports = {
  CreateAnalysis,
  ListMyAnalyses,
  GetAnalysis,
  DeleteAnalysis,
  MentorAnalyses,
  CommentOnAnalysis,
  CoachChat,
  Recommendations,
  AiHealth,
};
