const bcrypt = require("bcrypt");
const { validationResult } = require("express-validator");
const httpStatusCode = require("../constant/httpStatusCode");
const UserModel = require("../models/userModel");
const AdminModel = require("../models/adminModel");
const TeacherModel = require("../models/teacherModel");
const { getToken } = require("../middleware/authMiddleware");
const {SendEmail}=require('../services/emailServices');

const registerUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { firstname, lastname, password, phone, role } = req.body;
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!firstname || !email || !password || String(password).length < 8) {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "Name, email and a password of at least 8 characters are required.",
      });
    }
    // Admin approval rules (see README): mentors wait for approval by default,
    // players only when REQUIRE_PLAYER_APPROVAL=true.
    const playerStatus = process.env.REQUIRE_PLAYER_APPROVAL === "true" ? "pending" : "approved";
    const mentorStatus = process.env.REQUIRE_MENTOR_APPROVAL === "false" ? "approved" : "pending";

    // Check if user already exists
    const existingUser = await UserModel.findOne({ email });
    const existingTeacher = await TeacherModel.findOne({ email });

    if (existingUser || existingTeacher) {
      return res.status(httpStatusCode.CONFLICT).json({
        success: false,
        message:
          "User is already registered with this email or phone. Please sign in.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let newUser;
    if (role === "student") {
      newUser = await UserModel.create({
        firstname,
        lastname,
        username: firstname + " " + lastname,
        email,
        password: hashedPassword,
        phone,
        role: "student",
        status: playerStatus,
      });
    } else if (role === "teacher") {
      newUser = await TeacherModel.create({
        firstname,
        lastname,
        username: firstname + " " + lastname,
        email,
        password: hashedPassword,
        phone,
        role: "teacher",
        status: mentorStatus,
      });
    } else {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "Invalid role specified",
      });
    }

     // Send a congratulatory email safely
     try {
       SendEmail(email, newUser.username).catch(err => console.warn("Email notice could not be delivered:", err.message));
     } catch (e) {
       console.warn("Email service error:", e.message);
     }
    return res.status(httpStatusCode.CREATED).json({
      success: true,
      message:
        newUser.status === "pending"
          ? "Registered! An admin will approve your account shortly."
          : "User registered successfully!",
      data: newUser,
    });
  } catch (error) {
    console.error("Error registering user:", error);
    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Something went wrong!",
      error: error.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { password } = req.body;
    const email = String(req.body.email || "").trim().toLowerCase();

    // Check if user exists in any of the relevant collections
    let user = await UserModel.findOne({ email });
    if (!user) {
      user = await AdminModel.findOne({ email });
      if (!user) {
        user = await TeacherModel.findOne({ email });
      }
    }

    if (!user) {
      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Invalid email or user not registered!",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(httpStatusCode.UNAUTHORIZED).json({
        success: false,
        message: "Invalid password",
      });
    }

    if (user.status === "pending") {
      return res.status(httpStatusCode.FORBIDDEN).json({
        success: false,
        message: "Your account is waiting for admin approval.",
      });
    }
    if (user.status === "suspended") {
      return res.status(httpStatusCode.FORBIDDEN).json({
        success: false,
        message: "Your account has been suspended. Contact support.",
      });
    }
    const token = await getToken(user);

    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Successfully logged in!",
      data: { user, token, role: user.role },
    });
  } catch (error) {
    console.error("Error logging in:", error);
    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Something went wrong!",
      error: error.message,
    });
  }
};

const ViewUsers = async (req, res) => {
  try {
    const Users = await UserModel.find();
    if (!Users) {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        message: "users are not found",
      });
    }

    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "viewd successfully",
      data: Users,
    });
  } catch (error) {
    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "something went wrong !!",
      error: error.message,
    });
  }
};


const ViewStudentDetails = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        errors: errors.array(),
      });
    }
    const user = await UserModel.findById(req.user._id);
    if (!user) {
      return res.status(httpStatusCode.NOT_FOUND).json({
        success: false,
        message: "student is not found",
      });
    }
    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "Student details",
      data: user,
    });
  } catch (error) {
    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: error.message,
    });
  }
};

const UpdateStudentDetails = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(httpStatusCode.BAD_REQUEST).json({
        success: false,
        errors: errors.array(),
      });
    }

    const {
      firstname,
      lastname,
      email,
      phone,
      expertise,
      username,
      password,
      confirmPassword,
      pincode,
      address,
      city,
      country,
      aboutInfo,
      personalWebsite,
      githubProfile,
    } = req.body;
    const profileImage = req.file ? req.file.filename : undefined;

    const updatedUser = await UserModel.findByIdAndUpdate(
      req.user._id,
      {
        firstname,
        lastname,
        phone,
        expertise,
        username,
        profileImage,
        pincode,
        address,
        city,
        country,
        aboutInfo,
        personalWebsite,
        githubProfile,
      },
      { new: true }
    ); // Ensure you get the updated document back

    if (!updatedUser) {
      return res.status(httpStatusCode.NOT_FOUND).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(httpStatusCode.OK).json({
      success: true,
      message: "User details successfully updated",
      data: updatedUser,
    });
  } catch (error) {
    return res.status(httpStatusCode.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to update User details",
      error: error.message,
    });
  }
};


module.exports = {
  registerUser,
  loginUser,
  ViewUsers,
  ViewStudentDetails,
  UpdateStudentDetails
};
