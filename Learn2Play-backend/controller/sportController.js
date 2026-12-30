const httpStatusCode = require("../constant/httpStatusCode");
const SportModel = require("../models/sportModel");
const CourseModel = require("../models/courseModel");
const TeacherModel = require("../models/teacherModel");

// GET /sports?type=indoor|outdoor
const ListSports = async (req, res) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    const sports = await SportModel.find(filter).sort({ name: 1 }).lean();
    const counts = await CourseModel.aggregate([
      { $match: { sport: { $ne: null }, status: "publish" } },
      { $group: { _id: "$sport", n: { $sum: 1 } } },
    ]);
    const bySport = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    return res.status(httpStatusCode.OK).json({
      success: true,
      data: sports.map((s) => ({ ...s, courseCount: bySport[String(s._id)] || 0 })),
    });
  } catch (error) {
    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({ success: false, message: error.message });
  }
};

// GET /sports/:slug -> sport with its courses and mentors
const GetSport = async (req, res) => {
  try {
    const sport = await SportModel.findOne({ slug: String(req.params.slug).toLowerCase() }).lean();
    if (!sport) {
      return res.status(httpStatusCode.NOT_FOUND).json({ success: false, message: "Sport not found" });
    }
    const [courses, mentors] = await Promise.all([
      CourseModel.find({ sport: sport._id, status: "publish" }).populate("teacherId").lean(),
      TeacherModel.find({ sports: sport._id, status: "approved" })
        .select("firstname lastname username expertise profileImage aboutInfo")
        .lean(),
    ]);
    courses.forEach((c) => c.teacherId && delete c.teacherId.password);
    return res.status(httpStatusCode.OK).json({ success: true, data: { ...sport, courses, mentors } });
  } catch (error) {
    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({ success: false, message: error.message });
  }
};

module.exports = { ListSports, GetSport };
