const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const { Submission, Judge } = require("../models/Submission");

const PKT_FORMATTER = new Intl.DateTimeFormat("en-PK", {
  timeZone: "Asia/Karachi",
  dateStyle: "medium",
  timeStyle: "short",
});

const getDeadlineConfig = () => {
  const iso = process.env.SUBMISSION_DEADLINE_ISO;
  const deadlineMs = iso ? Date.parse(iso) : NaN;
  const hasDeadline = Number.isFinite(deadlineMs);
  const allowLate = process.env.ALLOW_LATE_SUBMISSIONS === "true";
  return {
    iso: hasDeadline ? new Date(deadlineMs).toISOString() : null,
    deadlineMs,
    hasDeadline,
    allowLate,
  };
};

const getQuotaConfig = () => {
  const pctRaw = Number(process.env.SHORTLIST_PERCENT);
  const maxRaw = Number(process.env.MAX_FINALISTS);
  const allowManualOverride = process.env.ALLOW_MANUAL_OVERRIDE === "true";

  return {
    shortlistPercent: Number.isFinite(pctRaw) && pctRaw > 0 ? pctRaw : 20,
    maxFinalists:
      Number.isFinite(maxRaw) && maxRaw >= 1 ? Math.floor(maxRaw) : 12,
    allowManualOverride,
  };
};

const computeQuotaCount = (totalValid, shortlistPercent, maxFinalists) => {
  if (!Number.isFinite(totalValid) || totalValid <= 0) return 0;
  return Math.min(
    Math.round(totalValid * (shortlistPercent / 100)),
    maxFinalists,
  );
};

const getTieBreakerTotals = (doc) => {
  const evals = Array.isArray(doc.evaluations) ? doc.evaluations : [];
  if (evals.length === 0) {
    return { liveBossBattle: 0, functionality: 0, aiOrchestration: 0 };
  }
  const avg = (key) => {
    const sum = evals.reduce(
      (acc, ev) => acc + Number(ev.tieBreakers?.[key] ?? 0),
      0,
    );
    return Number((sum / evals.length).toFixed(2));
  };
  return {
    liveBossBattle: avg("liveBossBattle"),
    functionality: avg("functionality"),
    aiOrchestration: avg("aiOrchestration"),
  };
};

const compareSubmissionsForShortlist = (a, b) => {
  const scoreA = typeof a.averageScore === "number" ? a.averageScore : -1;
  const scoreB = typeof b.averageScore === "number" ? b.averageScore : -1;
  if (scoreB !== scoreA) return scoreB - scoreA;

  const tbA = getTieBreakerTotals(a);
  const tbB = getTieBreakerTotals(b);

  // 1. Live Boss Battle -> 2. Functionality -> 3. AI Orchestration
  if (tbB.liveBossBattle !== tbA.liveBossBattle)
    return tbB.liveBossBattle - tbA.liveBossBattle;
  if (tbB.functionality !== tbA.functionality)
    return tbB.functionality - tbA.functionality;
  if (tbB.aiOrchestration !== tbA.aiOrchestration)
    return tbB.aiOrchestration - tbA.aiOrchestration;

  // Final deterministic fallback: earlier submission wins ties
  return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
};

const csvEscape = (value) => {
  const raw = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
};

const getHealth = (req, res) => {
  const deadline = getDeadlineConfig();
  const quota = getQuotaConfig();
  const now = new Date();
  const isPastDeadline = deadline.hasDeadline
    ? now.getTime() > deadline.deadlineMs
    : false;

  res.status(200).json({
    status: "ok",
    service: "vibe-coding-module",
    dbConnected: mongoose.connection.readyState === 1,
    serverTimeUtc: now.toISOString(),
    serverTimePkt: PKT_FORMATTER.format(now),
    deadlineUtc: deadline.iso,
    isPastDeadline,
    allowLateSubmissions: deadline.allowLate,
    shortlistQuota: {
      percent: quota.shortlistPercent,
      maxFinalists: quota.maxFinalists,
      allowManualOverride: quota.allowManualOverride,
      announcementDate: "2027-01-15",
    },
  });
};

const registerJudge = async (req, res) => {
  try {
    const providedSecret = req.headers["x-seed-secret"];
    const expectedSecret = process.env.JUDGE_SEED_SECRET;

    if (!expectedSecret || providedSecret !== expectedSecret) {
      return res.status(403).json({
        success: false,
        error: "Invalid or missing x-seed-secret header.",
      });
    }

    const { name, username, email, password, role } = req.validatedBody;
    const existing = await Judge.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: "A judge account with that email or username already exists.",
      });
    }

    const passwordHash = await Judge.hashPassword(password);
    const judge = await Judge.create({
      name,
      username,
      email,
      passwordHash,
      role,
    });

    return res.status(201).json({
      success: true,
      judge: {
        id: judge._id,
        name: judge.name,
        username: judge.username,
        email: judge.email,
        role: judge.role,
      },
    });
  } catch (err) {
    console.error("registerJudge error:", err);
    return res
      .status(500)
      .json({ success: false, error: "Failed to register judge account." });
  }
};

const loginJudge = async (req, res) => {
  try {
    const { identifier, password } = req.validatedBody;
    const normalized = identifier.toLowerCase();

    const judge = await Judge.findOne({
      $or: [{ email: normalized }, { username: normalized }],
      isActive: true,
    }).select("+passwordHash");

    if (!judge || !(await judge.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials.",
      });
    }

    const token = jwt.sign(
      { sub: judge._id.toString(), role: judge.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "12h" },
    );

    return res.status(200).json({
      success: true,
      token,
      expiresIn: process.env.JWT_EXPIRES_IN || "12h",
      judge: {
        id: judge._id,
        name: judge.name,
        username: judge.username,
        email: judge.email,
        role: judge.role,
      },
    });
  } catch (err) {
    console.error("loginJudge error:", err);
    return res
      .status(500)
      .json({ success: false, error: "Authentication failed." });
  }
};

const createSubmission = async (req, res) => {
  try {
    const deadline = getDeadlineConfig();
    const now = new Date();
    const isPastDeadline = deadline.hasDeadline
      ? now.getTime() > deadline.deadlineMs
      : false;

    if (isPastDeadline && !deadline.allowLate) {
      return res.status(403).json({
        success: false,
        error: "Submission deadline has passed.",
        deadlineUtc: deadline.iso,
      });
    }

    const payload = req.validatedBody;
    const submission = await Submission.create({
      ...payload,
      submittedAt: now,
      isLate: isPastDeadline,
      evaluations: [],
      averageScore: null,
      medianScore: null,
      status: "pending",
      isFinalist: false,
    });

    return res.status(201).json({
      success: true,
      submission: {
        id: submission._id,
        teamName: submission.teamName,
        projectTitle: submission.projectTitle,
        problemTrack: submission.problemTrack,
        submittedAt: submission.submittedAt,
        submittedAtPkt: PKT_FORMATTER.format(submission.submittedAt),
        isLate: submission.isLate,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        error:
          "A submission with this leader email and project title already exists.",
      });
    }
    console.error("createSubmission error:", err);
    return res
      .status(500)
      .json({ success: false, error: "Failed to record submission." });
  }
};

const listSubmissions = async (req, res) => {
  try {
    const { status, track, finalistOnly, minScore, search } = req.query;
    const filter = {};

    if (
      status &&
      ["pending", "reviewed", "shortlisted", "rejected"].includes(status)
    ) {
      filter.status = status;
    }
    if (
      track &&
      ["Karachi Local Impact", "Global Innovation", "Open Track"].includes(
        track,
      )
    ) {
      filter.problemTrack = track;
    }
    if (finalistOnly === "true") {
      filter.isFinalist = true;
    }
    if (minScore !== undefined && minScore !== "") {
      const numericMin = Number(minScore);
      if (Number.isFinite(numericMin)) {
        filter.averageScore = { $gte: numericMin };
      }
    }
    if (search && String(search).trim()) {
      const escaped = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { teamName: regex },
        { projectTitle: regex },
        { leaderName: regex },
        { institution: regex },
      ];
    }

    const submissions = await Submission.find(filter).lean();
    const sorted = [...submissions].sort(compareSubmissionsForShortlist);

    const deadline = getDeadlineConfig();
    const quota = getQuotaConfig();
    const validEligibleCount = submissions.filter(
      (doc) =>
        doc.status !== "rejected" &&
        typeof doc.averageScore === "number" &&
        (!deadline.hasDeadline ||
          new Date(doc.submittedAt).getTime() <= deadline.deadlineMs),
    ).length;
    const quotaCount = computeQuotaCount(
      validEligibleCount,
      quota.shortlistPercent,
      quota.maxFinalists,
    );

    const formatted = sorted.map((doc, idx) => ({
      ...doc,
      rank: idx + 1,
      tieBreakersAvg: getTieBreakerTotals(doc),
      submittedAtPkt: PKT_FORMATTER.format(new Date(doc.submittedAt)),
    }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      quota: {
        shortlistPercent: quota.shortlistPercent,
        maxFinalists: quota.maxFinalists,
        validEligibleCount,
        quotaCount,
        allowManualOverride: quota.allowManualOverride,
        announcementDate: "2027-01-15",
      },
      currentJudge: {
        id: req.judge._id,
        name: req.judge.name,
        role: req.judge.role,
      },
      submissions: formatted,
    });
  } catch (err) {
    console.error("listSubmissions error:", err);
    return res
      .status(500)
      .json({ success: false, error: "Failed to load submissions." });
  }
};

const scoreSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid submission ID." });
    }

    const submission = await Submission.findById(id);
    if (!submission) {
      return res
        .status(404)
        .json({ success: false, error: "Submission not found." });
    }

    const { score, liveBossBattle, functionality, aiOrchestration, notes } =
      req.validatedBody;
    const judgeIdStr = req.judge._id.toString();
    const existingIndex = submission.evaluations.findIndex(
      (ev) => ev.judgeId.toString() === judgeIdStr,
    );

    const record = {
      judgeId: req.judge._id,
      judgeName: req.judge.name,
      score,
      tieBreakers: {
        liveBossBattle: liveBossBattle ?? 0,
        functionality: functionality ?? 0,
        aiOrchestration: aiOrchestration ?? 0,
      },
      notes,
      updatedAt: new Date(),
    };

    if (existingIndex >= 0) {
      submission.evaluations[existingIndex] = record;
    } else {
      submission.evaluations.push(record);
    }

    submission.recomputeScores();
    await submission.save();

    return res.status(200).json({
      success: true,
      submission: {
        ...submission.toObject(),
        tieBreakersAvg: getTieBreakerTotals(submission),
        submittedAtPkt: PKT_FORMATTER.format(new Date(submission.submittedAt)),
      },
    });
  } catch (err) {
    console.error("scoreSubmission error:", err);
    return res
      .status(500)
      .json({ success: false, error: "Failed to save judge score." });
  }
};

const updateSubmissionMeta = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid submission ID." });
    }

    const submission = await Submission.findById(id);
    if (!submission) {
      return res
        .status(404)
        .json({ success: false, error: "Submission not found." });
    }

    const { status, isFinalist } = req.validatedBody;
    const { allowManualOverride } = getQuotaConfig();

    if (
      isFinalist !== undefined &&
      !allowManualOverride &&
      req.judge.role !== "head"
    ) {
      return res.status(403).json({
        success: false,
        error:
          "Manual finalist override is disabled. Enable ALLOW_MANUAL_OVERRIDE=true or use quota compute.",
      });
    }

    if (status !== undefined) submission.status = status;
    if (isFinalist !== undefined) {
      submission.isFinalist = isFinalist;
      if (isFinalist && submission.status !== "rejected") {
        submission.status = "shortlisted";
      }
    }

    await submission.save();
    return res.status(200).json({ success: true, submission });
  } catch (err) {
    console.error("updateSubmissionMeta error:", err);
    return res
      .status(500)
      .json({ success: false, error: "Failed to update submission status." });
  }
};

const computeShortlist = async (req, res) => {
  try {
    const deadline = getDeadlineConfig();
    const { shortlistPercent, maxFinalists } = getQuotaConfig();

    const validQuery = {
      status: { $ne: "rejected" },
      averageScore: { $ne: null },
      ...(deadline.hasDeadline
        ? { submittedAt: { $lte: new Date(deadline.deadlineMs) } }
        : {}),
    };

    const validSubmissions = await Submission.find(validQuery).lean();
    const totalValid = validSubmissions.length;
    const quotaCount = computeQuotaCount(
      totalValid,
      shortlistPercent,
      maxFinalists,
    );

    const ranked = [...validSubmissions].sort(compareSubmissionsForShortlist);
    const finalists = ranked.slice(0, quotaCount);
    const finalistIds = new Set(finalists.map((s) => String(s._id)));

    await Submission.updateMany({}, { $set: { isFinalist: false } });

    if (finalistIds.size > 0) {
      await Submission.updateMany(
        { _id: { $in: Array.from(finalistIds) } },
        { $set: { isFinalist: true, status: "shortlisted" } },
      );
    }

    return res.status(200).json({
      success: true,
      announcementDate: "2027-01-15",
      deadlineUtc: deadline.iso,
      totalValidSubmissions: totalValid,
      shortlistPercent,
      maxFinalists,
      finalistCount: finalistIds.size,
      shortlistIds: Array.from(finalistIds),
    });
  } catch (err) {
    console.error("computeShortlist error:", err);
    return res
      .status(500)
      .json({ success: false, error: "Failed to compute shortlist quota." });
  }
};

const deleteSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid submission ID." });
    }

    const deleted = await Submission.findByIdAndDelete(id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, error: "Submission not found." });
    }

    return res.status(200).json({ success: true, deletedId: id });
  } catch (err) {
    console.error("deleteSubmission error:", err);
    return res
      .status(500)
      .json({ success: false, error: "Failed to delete submission." });
  }
};

const exportShortlistCsv = async (req, res) => {
  try {
    const allFinalists = await Submission.find({ isFinalist: true }).lean();
    const ranked = [...allFinalists].sort(compareSubmissionsForShortlist);

    const headers = [
      "Rank",
      "Team Name",
      "Project Title",
      "Track",
      "Leader Name",
      "Leader Email",
      "Leader Phone",
      "Institution",
      "Average Score",
      "Median Score",
      "Live Boss Battle Avg",
      "Functionality Avg",
      "AI Orchestration Avg",
      "Judge Count",
      "Finalist",
      "Status",
      "Late Submission",
      "Submitted (PKT)",
      "Deployed URL",
      "Repo URL",
      "App Link",
    ];

    const lines = [headers.map(csvEscape).join(",")];
    ranked.forEach((row, index) => {
      const tb = getTieBreakerTotals(row);
      lines.push(
        [
          index + 1,
          row.teamName,
          row.projectTitle,
          row.problemTrack,
          row.leaderName,
          row.leaderEmail,
          row.leaderPhone,
          row.institution,
          row.averageScore ?? "",
          row.medianScore ?? "",
          tb.liveBossBattle,
          tb.functionality,
          tb.aiOrchestration,
          row.evaluations ? row.evaluations.length : 0,
          row.isFinalist ? "YES" : "NO",
          row.status,
          row.isLate ? "YES" : "NO",
          PKT_FORMATTER.format(new Date(row.submittedAt)),
          row.deployedUrl,
          row.repoUrl,
          row.appLink || "",
        ]
          .map(csvEscape)
          .join(","),
      );
    });

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="pro-genesis-vibe-coding-shortlist-2027-01-15.csv"',
    );
    return res.status(200).send(lines.join("\r\n"));
  } catch (err) {
    console.error("exportShortlistCsv error:", err);
    return res
      .status(500)
      .json({ success: false, error: "Failed to export shortlist CSV." });
  }
};

module.exports = {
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
};
