const jwt = require("jsonwebtoken");
require("dotenv").config();
const httpStatusCode = require("../constant/httpStatusCode");

// Only the fields the API needs go in the token, never the password hash.
async function getToken(user) {
  const payload = {
    _id: user._id,
    role: user.role,
    email: user.email,
    username: user.username,
    profileImage: user.profileImage,
  };
  return jwt.sign({ user: payload }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

// The frontend sends the token either as an Authorization header
// ("<token>" or "Bearer <token>") or, in older calls, inside body.headers.
function extractToken(req) {
  const raw =
    req.headers.authorization ||
    (req.body && req.body.headers && req.body.headers.Authorization);
  if (!raw || raw === "null" || raw === "undefined") return null;
  return raw.startsWith("Bearer ") ? raw.slice(7) : raw;
}

function verifyToken(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res
      .status(httpStatusCode.UNAUTHORIZED)
      .json({ success: false, message: "Unauthorized: Token not provided" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (error) {
    return res
      .status(httpStatusCode.UNAUTHORIZED)
      .json({ success: false, message: "Unauthorized: Invalid or expired token" });
  }
}

// Usage: Router.get("/admin/x", verifyToken, requireRole("admin"), handler)
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(httpStatusCode.FORBIDDEN || 403)
        .json({ success: false, message: "You do not have access to this resource" });
    }
    next();
  };
}

module.exports = {
  getToken,
  verifyToken,
  verifyTokenNew: verifyToken, // kept for existing routes
  requireRole,
  extractToken,
};
