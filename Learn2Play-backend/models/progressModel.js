const mongoose = require("mongoose");

// Per-athlete, per-course progress: which modules are done, plus mentor feedback.
const ProgressSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "course", required: true },
    completedModules: [{ type: mongoose.Schema.Types.ObjectId }],
    percent: { type: Number, default: 0 },
    lastActivityAt: { type: Date, default: Date.now },
    feedback: [
      {
        teacher: { type: mongoose.Schema.Types.ObjectId, ref: "teacher" },
        message: String,
        rating: { type: Number, min: 1, max: 5 },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);
ProgressSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model("progress", ProgressSchema);
