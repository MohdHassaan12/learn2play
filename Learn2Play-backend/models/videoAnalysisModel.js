const mongoose = require("mongoose");

// A practice video uploaded by an athlete and its AI technique analysis.
const VideoAnalysisSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sport: { type: String, default: "football" },
    drill: { type: String, default: "shot" },
    kickingFoot: { type: String, enum: ["left", "right", null], default: null },
    videoFile: { type: String, required: true },
    status: { type: String, enum: ["processing", "done", "failed"], default: "processing" },
    error: { type: String },
    result: { type: mongoose.Schema.Types.Mixed },
    mentorComments: [
      {
        teacher: { type: mongoose.Schema.Types.ObjectId, ref: "teacher" },
        message: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("videoAnalysis", VideoAnalysisSchema);
