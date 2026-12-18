const mongoose = require("mongoose");

// One pending reset per email. The OTP is stored hashed and expires automatically.
const PasswordResetSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  otpHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

module.exports = mongoose.model("passwordReset", PasswordResetSchema);
