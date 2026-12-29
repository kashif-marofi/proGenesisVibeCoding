const mongoose = require("mongoose");

/**
 * Connects to MongoDB Atlas using MONGODB_URI from environment variables.
 * Exits the process with code 1 on fatal connection failure so Render
 * restarts/alerts instead of serving broken API responses.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error(
      "❌ FATAL: MONGODB_URI is not defined in environment variables.",
    );
    process.exit(1);
  }

  try {
    mongoose.set("strictQuery", true);

    const conn = await mongoose.connect(uri, {
      // Fail fast on unreachable cluster during startup/deploys
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 10,
    });

    console.log(
      `✅ MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`,
    );
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
