const { z } = require("zod");

const isSafeHttpUrl = (val) => {
  if (!val || val.trim() === "") return true;
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500, "URL is too long")
  .optional()
  .or(z.literal(""))
  .refine((val) => isSafeHttpUrl(val), {
    message: "URL must start with http:// or https://",
  });

const requiredUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required")
  .max(500, "URL is too long")
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    {
      message: "Must be a valid http:// or https:// URL",
    },
  );

const createSubmissionSchema = z.object({
  teamName: z.string().trim().min(2, "Team name is required").max(100),
  projectTitle: z.string().trim().min(2, "Project title is required").max(120),
  leaderName: z.string().trim().min(2, "Leader name is required").max(80),
  leaderEmail: z
    .string()
    .trim()
    .email("Valid leader email is required")
    .max(120),
  leaderPhone: z
    .string()
    .trim()
    .min(7, "Valid contact number is required")
    .max(25)
    .regex(/^[+0-9\s()-]+$/, "Phone number contains invalid characters"),
  institution: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .optional()
    .default("NED University"),
  teamSize: z.coerce.number().int().min(1).max(4).optional().default(1),
  members: z
    .union([z.array(z.string().trim().max(80)), z.string().max(400)])
    .optional()
    .default([]),
  problemTrack: z
    .enum(["Karachi Local Impact", "Global Innovation", "Open Track"])
    .optional()
    .default("Karachi Local Impact"),
  summary: z
    .string()
    .trim()
    .min(20, "Summary must be at least 20 characters")
    .max(1200),
  deployedUrl: requiredUrlSchema,
  repoUrl: requiredUrlSchema,
  appLink: optionalUrlSchema,
});

const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Email or username is required"),
  password: z.string().min(6, "Password is required"),
});

const registerJudgeSchema = z.object({
  name: z.string().trim().min(2).max(80),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(40)
    .regex(
      /^[a-z0-9_-]+$/,
      "Username may only contain letters, numbers, _ or -",
    ),
  email: z.string().trim().toLowerCase().email(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  role: z.enum(["head", "judge"]).optional().default("judge"),
});

// const scoreSubmissionSchema = z.object({
//   score: z.coerce
//     .number()
//     .min(0, "Score cannot be less than 0")
//     .max(100, "Score cannot exceed 100"),
//   notes: z.string().trim().max(1000).optional().default(""),
// });

const scoreSubmissionSchema = z.object({
  score: z.coerce
    .number()
    .min(0, "Score cannot be less than 0")
    .max(100, "Score cannot exceed 100"),
  liveBossBattle: z.coerce.number().min(0).max(100).optional().default(0),
  functionality: z.coerce.number().min(0).max(100).optional().default(0),
  aiOrchestration: z.coerce.number().min(0).max(100).optional().default(0),
  notes: z.string().trim().max(1000).optional().default(""),
});

const updateMetaSchema = z.object({
  status: z.enum(["pending", "reviewed", "shortlisted", "rejected"]).optional(),
  isFinalist: z.boolean().optional(),
});

const formatZodError = (err) =>
  err.issues.map((issue) => ({
    field: issue.path.join(".") || "body",
    message: issue.message,
  }));

const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      details: formatZodError(result.error),
    });
  }
  req.validatedBody = result.data;
  return next();
};

const validateSubmission = (req, res, next) => {
  const runner = validateBody(createSubmissionSchema);
  return runner(req, res, () => {
    const rawMembers = req.validatedBody.members;
    let normalizedMembers = [];

    if (Array.isArray(rawMembers)) {
      normalizedMembers = rawMembers.map((m) => m.trim()).filter(Boolean);
    } else if (typeof rawMembers === "string" && rawMembers.trim()) {
      normalizedMembers = rawMembers
        .split(",")
        .map((m) => m.trim())
        .filter(Boolean);
    }

    req.validatedBody.members = normalizedMembers.slice(0, 3);
    return next();
  });
};

module.exports = {
  validateSubmission,
  validateLogin: validateBody(loginSchema),
  validateRegisterJudge: validateBody(registerJudgeSchema),
  validateScoreSubmission: validateBody(scoreSubmissionSchema),
  validateUpdateMeta: validateBody(updateMetaSchema),
};
