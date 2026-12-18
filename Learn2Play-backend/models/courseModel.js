const mongoose = require("mongoose");
const CourseSchema = new mongoose.Schema(
  {
    courseTitle: {
      type: String,
      required: false,
    },
    courseCategory: {
      type: String,
      required: false,
    },
    videoLink: {
      type: String,
      required: false,
    },
    aboutCourse: {
      type: String,
      required: false,
    },
    learnItems: {
      type: [],
      required: false,
    },
    materialIncludesItems: {
      type: [],
      required: false,
    },
    requirementItems: {
      type: [],
      required: false,
    },
    tagItems: {
      type: [],
      required: false,
    },
    audienceItems: {
      type: [],
      required: false,
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "teacher",
      required: false,
    },
    sport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "sport",
      required: false,
    },
    // Ordered lessons/drills. Progress tracking marks these complete.
    modules: [
      {
        title: { type: String, required: true },
        description: { type: String },
        videoLink: { type: String },
        kind: { type: String, enum: ["lesson", "drill", "quiz"], default: "lesson" },
        durationMinutes: { type: Number, default: 10 },
      },
    ],
    status: {
      type: String,
      required: false,
    },
    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "review",
        required: false,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("course", CourseSchema);
