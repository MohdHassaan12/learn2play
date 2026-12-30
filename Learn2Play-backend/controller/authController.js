const crypto = require("crypto");
const bcrypt = require("bcrypt");
const httpStatusCode = require("../constant/httpStatusCode");
const UserModel = require("../models/userModel");
const TeacherModel = require("../models/teacherModel");
const AdminModel = require("../models/adminModel");
const PasswordReset = require("../models/passwordResetModel");
const { SendOtpEmail } = require("../services/emailServices");

const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

async function findAccountByEmail(email) {
  return (
    (await UserModel.findOne({ email })) ||
    (await TeacherModel.findOne({ email })) ||
    (await AdminModel.findOne({ email }))
  );
}

// POST /auth/forgot-password { email }
// Always answers the same way so nobody can probe which emails are registered.
const ForgotPassword = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!email) {
      return res.status(httpStatusCode.BAD_REQUEST).json({ success: false, message: "Email is required" });
    }
    const account = await findAccountByEmail(email);
    if (account) {
      const otp = String(crypto.randomInt(100000, 1000000));
      await PasswordReset.findOneAndUpdate(
        { email },
        { otpHash: await bcrypt.hash(otp, 10), attempts: 0, expiresAt: new Date(Date.now() + OTP_TTL_MS) },
        { upsert: true }
      );
      await SendOtpEmail(email, otp);
    }
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "If that email is registered, a 6-digit code has been sent to it.",
    });
  } catch (error) {
    console.error("ForgotPassword error:", error);
    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({ success: false, message: "Could not send reset code" });
  }
};

// POST /auth/reset-password { email, otp, newPassword }
const ResetPassword = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(httpStatusCode.BAD_REQUEST).json({ success: false, message: "Email, code and new password are required" });
    }
    if (String(newPassword).length < 8) {
      return res.status(httpStatusCode.BAD_REQUEST).json({ success: false, message: "Password must be at least 8 characters" });
    }
    const reset = await PasswordReset.findOne({ email });
    if (!reset || reset.expiresAt < new Date() || reset.attempts >= MAX_ATTEMPTS) {
      return res.status(httpStatusCode.BAD_REQUEST).json({ success: false, message: "Code is invalid or has expired. Request a new one." });
    }
    const ok = await bcrypt.compare(String(otp), reset.otpHash);
    if (!ok) {
      reset.attempts += 1;
      await reset.save();
      return res.status(httpStatusCode.BAD_REQUEST).json({ success: false, message: "Incorrect code" });
    }
    const account = await findAccountByEmail(email);
    if (!account) {
      return res.status(httpStatusCode.BAD_REQUEST).json({ success: false, message: "Account not found" });
    }
    account.password = await bcrypt.hash(String(newPassword), 10);
    await account.save();
    await PasswordReset.deleteOne({ email });
    return res.status(httpStatusCode.OK).json({ success: true, message: "Password updated. You can now log in." });
  } catch (error) {
    console.error("ResetPassword error:", error);
    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({ success: false, message: "Could not reset password" });
  }
};

module.exports = { ForgotPassword, ResetPassword };
