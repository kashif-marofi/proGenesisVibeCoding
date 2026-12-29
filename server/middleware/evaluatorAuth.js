const jwt = require("jsonwebtoken");
const { Judge } = require("../models/Submission");

/**
 * Authenticates individual judge / module head requests via Bearer JWT.
 */
const evaluatorAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        error: "Authentication required. Sign in with your judge account.",
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        error: "Missing bearer token.",
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error("❌ JWT_SECRET is not configured.");
      return res.status(500).json({
        success: false,
        error: "Server authentication configuration error.",
      });
    }

    const decoded = jwt.verify(token, secret);
    const judge = await Judge.findById(decoded.sub).select("-passwordHash");

    if (!judge || !judge.isActive) {
      return res.status(401).json({
        success: false,
        error: "Judge account is invalid or inactive.",
      });
    }

    req.judge = judge;
    return next();
  } catch (err) {
    const isExpired = err.name === "TokenExpiredError";
    return res.status(401).json({
      success: false,
      error: isExpired
        ? "Session expired. Please sign in again."
        : "Invalid authentication token.",
    });
  }
};

/**
 * Restricts destructive or final-authority actions to the Module Head role.
 */
const requireHead = (req, res, next) => {
  if (!req.judge || req.judge.role !== "head") {
    return res.status(403).json({
      success: false,
      error: "Module Head privileges are required for this action.",
    });
  }
  return next();
};

module.exports = { evaluatorAuth, requireHead };
