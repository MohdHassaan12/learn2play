const mongoose = require("mongoose");

// Independent practice sessions an athlete logs on their own ground.
const PracticeLogSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sport: { type: mongoose.Schema.Types.ObjectId, ref: "sport" },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "course" },
    drill: { type: String, required: true },
    durationMinutes: { type: Number, required: true, min: 1, max: 600 },
    selfRating: { type: Number, min: 1, max: 10 },
    notes: { type: String, maxlength: 2000 },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("practiceLog", PracticeLogSchema);
