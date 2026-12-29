const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const submissionRoutes = require("./routes/submissionRoutes");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 5000;

// Trust Render / reverse proxy headers so rate-limit & IP checks work accurately
app.set("trust proxy", 1);

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "64kb" }));
app.use(express.urlencoded({ extended: false, limit: "64kb" }));

// API routes
app.use("/api", submissionRoutes);

// // Single-host production serving of Vite build (client/dist)
// const distPath = path.join(__dirname, "..", "client", "dist");
// app.use(express.static(distPath));

// app.get("*", (req, res, next) => {
//   if (req.path.startsWith("/api")) {
//     return next();
//   }
//   return res.sendFile(path.join(distPath, "index.html"), (err) => {
//     if (err) {
//       res.status(404).json({
//         success: false,
//         error: "Frontend build not found. Run npm run build in dev or deploy.",
//       });
//     }
//   });
// });


// Single-host production serving of Vite build (client/dist)
const distPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(distPath));

app.use((req, res, next) => {
  if (req.path.startsWith('/api') || req.method !== 'GET') {
    return next();
  }
  return res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).json({
        success: false,
        error: 'Frontend build not found. Run npm run build in dev or deploy.',
      });
    }
  });
});


// Centralized error handler
app.use((err, req, res, next) => {
  if (err && err.message && err.message.includes("CORS")) {
    return res.status(403).json({ success: false, error: err.message });
  }
  console.error("Unhandled server error:", err);
  return res
    .status(500)
    .json({ success: false, error: "Internal server error." });
});

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Vibe Coding API listening on http://localhost:${PORT}`);
  });
};

startServer();
