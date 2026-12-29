const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

/**
 * 1. Judge Schema — Individual evaluator / module head accounts
 * Replaces shared tokens with proper per-judge authentication and attribution.
 */
const judgeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Judge name is required"],
      trim: true,
      maxlength: 80,
    },
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 40,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false, // Never return password hash in default queries
    },
    role: {
      type: String,
      enum: ["head", "judge"],
      default: "judge",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

/**
 * Verify plaintext password against stored bcrypt hash.
 */
judgeSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.passwordHash);
};

/**
 * Static helper to hash passwords consistently with cost factor 10.
 */
judgeSchema.statics.hashPassword = async function (plainPassword) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

/**
 * 2. Embedded Evaluation Sub-Schema — One record per judge per submission
 */
const evaluationSchema = new mongoose.Schema(
  {
    judgeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Judge",
      required: true,
    },
    judgeName: {
      type: String,
      required: true,
      trim: true,
    },
    score: {
      type: Number,
      required: true,
      min: [0, "Score cannot be less than 0"],
      max: [100, "Score cannot exceed 100"],
    },
    // Optional tie-breaker breakdown (0-100 each) for deterministic ranking
    tieBreakers: {
      liveBossBattle: { type: Number, min: 0, max: 100, default: 0 },
      functionality: { type: Number, min: 0, max: 100, default: 0 },
      aiOrchestration: { type: Number, min: 0, max: 100, default: 0 },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

/**
 * 3. Submission Schema — Links-only to stay well inside MongoDB Atlas M0 (512 MB)
 */
const submissionSchema = new mongoose.Schema(
  {
    teamName: {
      type: String,
      required: [true, "Team name is required"],
      trim: true,
      maxlength: 100,
    },
    projectTitle: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: 120,
    },
    leaderName: {
      type: String,
      required: [true, "Team leader name is required"],
      trim: true,
      maxlength: 80,
    },
    leaderEmail: {
      type: String,
      required: [true, "Leader email is required"],
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    leaderPhone: {
      type: String,
      required: [true, "Contact phone/WhatsApp is required"],
      trim: true,
      maxlength: 25,
    },
    institution: {
      type: String,
      required: [true, "University/institution is required"],
      trim: true,
      maxlength: 120,
      default: "NED University",
    },
    teamSize: {
      type: Number,
      min: 1,
      max: 4,
      default: 1,
    },
    members: {
      type: [String],
      default: [],
    },
    problemTrack: {
      type: String,
      enum: ["Karachi Local Impact", "Global Innovation", "Open Track"],
      default: "Karachi Local Impact",
    },
    summary: {
      type: String,
      required: [true, "Project summary is required"],
      trim: true,
      maxlength: 1200,
    },
    // Links-only policy (no binary uploads / no GridFS)
    deployedUrl: {
      type: String,
      required: [true, "Deployed website URL is required"],
      trim: true,
      maxlength: 500,
    },
    repoUrl: {
      type: String,
      required: [true, "Git repository URL is required"],
      trim: true,
      maxlength: 500,
    },
    appLink: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    // Server-recorded UTC timestamp (displayed in Asia/Karachi on client)
    submittedAt: {
      type: Date,
      default: () => new Date(),
      immutable: true,
    },
    isLate: {
      type: Boolean,
      default: false,
    },
    // Per-judge scores & server-computed stats
    evaluations: {
      type: [evaluationSchema],
      default: [],
    },
    averageScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    medianScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ["pending", "reviewed", "shortlisted", "rejected"],
      default: "pending",
    },
    isFinalist: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for fast duplicate checks and evaluator sorting/filtering
submissionSchema.index({ leaderEmail: 1, projectTitle: 1 }, { unique: true });
submissionSchema.index({ teamName: 1 });
submissionSchema.index({ averageScore: -1, submittedAt: -1 });
submissionSchema.index({ isFinalist: 1, status: 1 });

/**
 * Recompute server-side averageScore and medianScore from evaluations[].
 * Always call this before saving after any judge submits or edits a score.
 */
submissionSchema.methods.recomputeScores = function () {
  if (!this.evaluations || this.evaluations.length === 0) {
    this.averageScore = null;
    this.medianScore = null;
    if (this.status === "reviewed") this.status = "pending";
    return;
  }

  const scores = this.evaluations
    .map((e) => Number(e.score))
    .filter((s) => Number.isFinite(s))
    .sort((a, b) => a - b);

  if (scores.length === 0) {
    this.averageScore = null;
    this.medianScore = null;
    return;
  }

  const sum = scores.reduce((acc, val) => acc + val, 0);
  this.averageScore = Number((sum / scores.length).toFixed(2));

  const mid = Math.floor(scores.length / 2);
  this.medianScore =
    scores.length % 2 === 0
      ? Number(((scores[mid - 1] + scores[mid]) / 2).toFixed(2))
      : Number(scores[mid].toFixed(2));

  // Automatically promote status from pending -> reviewed once scored
  if (this.status === "pending") {
    this.status = "reviewed";
  }
};

const Judge = mongoose.model("Judge", judgeSchema);
const Submission = mongoose.model("Submission", submissionSchema);

module.exports = { Submission, Judge };
