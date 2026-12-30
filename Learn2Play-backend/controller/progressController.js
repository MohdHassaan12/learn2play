const mongoose = require("mongoose");
const httpStatusCode = require("../constant/httpStatusCode");
const ProgressModel = require("../models/progressModel");
const CourseModel = require("../models/courseModel");
const UserModel = require("../models/userModel");
const PracticeLog = require("../models/practiceLogModel");

const bad = (res, message, code = httpStatusCode.BAD_REQUEST) =>
  res.status(code).json({ success: false, message });

function computePercent(course, completed) {
  const total = (course.modules || []).length;
  if (!total) return 0;
  const ids = new Set(course.modules.map((m) => String(m._id)));
  const done = completed.filter((id) => ids.has(String(id))).length;
  return Math.round((done / total) * 100);
}

// GET /progress  -> athlete's progress across all enrolled courses
const MyProgress = async (req, res) => {
  try {
    const student = await UserModel.findById(req.user._id).populate("enrolledCourses").lean();
    if (!student) return bad(res, "Athlete not found", httpStatusCode.NOT_FOUND);
    const progress = await ProgressModel.find({ student: req.user._id })
      .populate("feedback.teacher", "firstname lastname username")
      .lean();
    const byCourse = Object.fromEntries(progress.map((p) => [String(p.course), p]));
    const data = (student.enrolledCourses || []).map((course) => {
      const p = byCourse[String(course._id)];
      return {
        courseId: course._id,
        courseTitle: course.courseTitle,
        courseCategory: course.courseCategory,
        totalModules: (course.modules || []).length,
        completedModules: p ? p.completedModules : [],
        percent: p ? computePercent(course, p.completedModules) : 0,
        lastActivityAt: p ? p.lastActivityAt : null,
        feedback: p ? p.feedback : [],
      };
    });
    return res.status(httpStatusCode.OK).json({ success: true, data });
  } catch (error) {
    return bad(res, error.message, httpStatusCode.INTERNAL_SERVER_ERROR);
  }
};

// POST /progress/:courseId/modules/:moduleId  { completed: true|false }
const SetModuleComplete = async (req, res) => {
  try {
    const { courseId, moduleId } = req.params;
    if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(moduleId)) return bad(res, "Invalid id");
    const completed = req.body.completed !== false;
    const [course, student] = await Promise.all([
      CourseModel.findById(courseId).lean(),
      UserModel.findById(req.user._id).lean(),
    ]);
    if (!course) return bad(res, "Course not found", httpStatusCode.NOT_FOUND);
    if (!student || !(student.enrolledCourses || []).some((c) => String(c) === courseId)) {
      return bad(res, "Enroll in this course first", httpStatusCode.FORBIDDEN);
    }
    if (!(course.modules || []).some((m) => String(m._id) === moduleId)) return bad(res, "Module not found", httpStatusCode.NOT_FOUND);

    const update = completed
      ? { $addToSet: { completedModules: moduleId } }
      : { $pull: { completedModules: moduleId } };
    let progress = await ProgressModel.findOneAndUpdate(
      { student: req.user._id, course: courseId },
      { ...update, $set: { lastActivityAt: new Date() } },
      { upsert: true, new: true }
    );
    progress.percent = computePercent(course, progress.completedModules);
    await progress.save();
    return res.status(httpStatusCode.OK).json({ success: true, data: progress });
  } catch (error) {
    return bad(res, error.message, httpStatusCode.INTERNAL_SERVER_ERROR);
  }
};

// GET /teacher/students-progress -> progress of athletes in the mentor's courses
const MentorStudentsProgress = async (req, res) => {
  try {
    const courses = await CourseModel.find({ teacherId: req.user._id }).select("courseTitle modules").lean();
    const ids = courses.map((c) => c._id);
    const students = await UserModel.find({ enrolledCourses: { $in: ids } })
      .select("firstname lastname username email profileImage enrolledCourses")
      .lean();
    const progress = await ProgressModel.find({ course: { $in: ids } }).lean();
    const key = (s, c) => `${s}:${c}`;
    const pMap = Object.fromEntries(progress.map((p) => [key(p.student, p.course), p]));
    const rows = [];
    for (const s of students) {
      for (const c of courses) {
        if (!(s.enrolledCourses || []).some((e) => String(e) === String(c._id))) continue;
        const p = pMap[key(s._id, c._id)];
        rows.push({
          studentId: s._id,
          studentName: s.username || `${s.firstname} ${s.lastname}`,
          email: s.email,
          courseId: c._id,
          courseTitle: c.courseTitle,
          percent: p ? computePercent(c, p.completedModules) : 0,
          lastActivityAt: p ? p.lastActivityAt : null,
          feedbackCount: p ? (p.feedback || []).length : 0,
        });
      }
    }
    return res.status(httpStatusCode.OK).json({ success: true, data: rows });
  } catch (error) {
    return bad(res, error.message, httpStatusCode.INTERNAL_SERVER_ERROR);
  }
};

// POST /teacher/feedback { studentId, courseId, message, rating }
const GiveFeedback = async (req, res) => {
  try {
    const { studentId, courseId, message, rating } = req.body;
    if (!mongoose.isValidObjectId(studentId) || !mongoose.isValidObjectId(courseId)) return bad(res, "Invalid id");
    if (!message || !String(message).trim()) return bad(res, "Feedback message is required");
    const course = await CourseModel.findOne({ _id: courseId, teacherId: req.user._id }).lean();
    if (!course) return bad(res, "You can only give feedback on your own courses", httpStatusCode.FORBIDDEN);
    const enrolled = await UserModel.exists({ _id: studentId, enrolledCourses: courseId });
    if (!enrolled) return bad(res, "That athlete is not enrolled in this course", httpStatusCode.NOT_FOUND);
    const progress = await ProgressModel.findOneAndUpdate(
      { student: studentId, course: courseId },
      {
        $push: {
          feedback: {
            teacher: req.user._id,
            message: String(message).trim().slice(0, 2000),
            rating: rating ? Math.min(5, Math.max(1, Number(rating))) : undefined,
          },
        },
      },
      { upsert: true, new: true }
    );
    return res.status(httpStatusCode.CREATED).json({ success: true, data: progress });
  } catch (error) {
    return bad(res, error.message, httpStatusCode.INTERNAL_SERVER_ERROR);
  }
};

// Practice logs: POST /practice-logs, GET /practice-logs, DELETE /practice-logs/:id
const AddPracticeLog = async (req, res) => {
  try {
    const { drill, durationMinutes, selfRating, notes, date, sport, course } = req.body;
    if (!drill || !durationMinutes) return bad(res, "Drill and duration are required");
    const log = await PracticeLog.create({
      student: req.user._id,
      drill: String(drill).slice(0, 200),
      durationMinutes: Number(durationMinutes),
      selfRating: selfRating ? Number(selfRating) : undefined,
      notes,
      date: date ? new Date(date) : new Date(),
      sport: mongoose.isValidObjectId(sport) ? sport : undefined,
      course: mongoose.isValidObjectId(course) ? course : undefined,
    });
    return res.status(httpStatusCode.CREATED).json({ success: true, data: log });
  } catch (error) {
    return bad(res, error.message, httpStatusCode.BAD_REQUEST);
  }
};

const ListPracticeLogs = async (req, res) => {
  try {
    const logs = await PracticeLog.find({ student: req.user._id })
      .sort({ date: -1 })
      .limit(200)
      .populate("sport", "name slug")
      .lean();
    // Weekly summary for the dashboard chart (last 8 weeks).
    const weekMs = 7 * 24 * 3600 * 1000;
    const now = Date.now();
    const weeks = Array.from({ length: 8 }, (_, i) => ({ weeksAgo: 7 - i, minutes: 0, sessions: 0 }));
    logs.forEach((l) => {
      const ago = Math.floor((now - new Date(l.date).getTime()) / weekMs);
      if (ago >= 0 && ago < 8) {
        weeks[7 - ago].minutes += l.durationMinutes;
        weeks[7 - ago].sessions += 1;
      }
    });
    const totalMinutes = logs.reduce((a, l) => a + l.durationMinutes, 0);
    return res.status(httpStatusCode.OK).json({ success: true, data: { logs, weeks, totalMinutes } });
  } catch (error) {
    return bad(res, error.message, httpStatusCode.INTERNAL_SERVER_ERROR);
  }
};

const DeletePracticeLog = async (req, res) => {
  try {
    const r = await PracticeLog.deleteOne({ _id: req.params.id, student: req.user._id });
    if (!r.deletedCount) return bad(res, "Log not found", httpStatusCode.NOT_FOUND);
    return res.status(httpStatusCode.OK).json({ success: true });
  } catch (error) {
    return bad(res, error.message, httpStatusCode.INTERNAL_SERVER_ERROR);
  }
};

module.exports = {
  MyProgress,
  SetModuleComplete,
  MentorStudentsProgress,
  GiveFeedback,
  AddPracticeLog,
  ListPracticeLogs,
  DeletePracticeLog,
};
