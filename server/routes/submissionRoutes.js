const express = require("express");
const cors = require("cors");
// const rateLimit = require("express-rate-limit");
const { rateLimit } = require("express-rate-limit");
const {
  getHealth,
  registerJudge,
  loginJudge,
  createSubmission,
  listSubmissions,
  scoreSubmission,
  updateSubmissionMeta,
  computeShortlist,
  deleteSubmission,
  exportShortlistCsv,
} = require("../controllers/submissionController");
const {
  validateSubmission,
  validateLogin,
  validateRegisterJudge,
  validateScoreSubmission,
  validateUpdateMeta,
} = require("../middleware/validateSubmission");
const { evaluatorAuth, requireHead } = require("../middleware/evaluatorAuth");

const router = express.Router();

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const routeCors = cors({
  origin(origin, callback) {
    // Allow same-origin / server-to-server / health checks with no Origin header
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed by CORS policy"));
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-seed-secret"],
});

const submissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many submission attempts. Please try again shortly.",
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many auth attempts. Please wait a few minutes.",
  },
});

router.use(routeCors);

// Keep-alive & status
router.get("/health", getHealth);

// Judge auth & one-time seeding
router.post(
  "/evaluator/register",
  authLimiter,
  validateRegisterJudge,
  registerJudge,
);
router.post("/evaluator/login", authLimiter, validateLogin, loginJudge);

// Public links-only team submission
router.post(
  "/submissions",
  submissionLimiter,
  validateSubmission,
  createSubmission,
);

// Protected /evaluator dashboard endpoints (static paths MUST precede /:id)
router.get("/submissions", evaluatorAuth, listSubmissions);
router.get("/submissions/export.csv", evaluatorAuth, exportShortlistCsv);
router.post(
  "/submissions/shortlist/compute",
  evaluatorAuth,
  requireHead,
  computeShortlist,
);
router.post(
  "/submissions/:id/score",
  evaluatorAuth,
  validateScoreSubmission,
  scoreSubmission,
);
router.patch(
  "/submissions/:id",
  evaluatorAuth,
  validateUpdateMeta,
  updateSubmissionMeta,
);
router.delete("/submissions/:id", evaluatorAuth, requireHead, deleteSubmission);

module.exports = router;
