const mongoose = require("mongoose");

// ER diagram: Sports (Sports_ID, Sports_Name), Indoor or Outdoor, linked to Courses and Mentors.
const SportSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    type: { type: String, enum: ["indoor", "outdoor"], required: true },
    description: { type: String },
    image: { type: String },
    rules: [{ type: String }],
    keySkills: [{ name: String, description: String }],
    // Professional roadmap: ordered stages from beginner to pro.
    roadmap: [
      {
        stage: String,
        level: { type: String, enum: ["beginner", "intermediate", "advanced", "pro"] },
        goals: [String],
        typicalDurationWeeks: Number,
      },
    ],
    // Whether the AI video analysis supports this sport yet.
    aiAnalysisEnabled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("sport", SportSchema);
