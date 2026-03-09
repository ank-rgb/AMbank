// youtube
// require("dotenv").config();
// const connecttoDB = require("./src/config/db");
// const app = require("./src/app");

// connecttoDB();

// const PORT = 3000;

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });


//my code
// 

require("dotenv").config();

const connecttoDB = require("./src/config/db");
const app = require("./src/app");

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connecttoDB();

    const server = app.listen(PORT, () => {
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log(`🏦  AMbank Server`);
      console.log(`🚀  Running on    → http://localhost:${PORT}`);
      console.log(`🌍  Environment   → ${process.env.NODE_ENV || "development"}`);
      console.log(`📅  Started at    → ${new Date().toLocaleString()}`);
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    });

    // ── Graceful shutdown ────────────────────────────────────────────────────
    // When you press Ctrl+C or the process is killed, close DB connection cleanly
    // instead of cutting it off abruptly — prevents data corruption
    const shutdown = async (signal) => {
      console.log(`\n⚠️  ${signal} received — shutting down gracefully...`);
      server.close(async () => {
        console.log("🔌  HTTP server closed");
        const mongoose = require("mongoose");
        await mongoose.connection.close();
        console.log("🗄️   MongoDB connection closed");
        console.log("✅  Shutdown complete");
        process.exit(0);
      });

      // Force shutdown if graceful close takes more than 10 seconds
      setTimeout(() => {
        console.error("❌  Forced shutdown after timeout");
        process.exit(1);
      }, 10000);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM")); // kill command
    process.on("SIGINT",  () => shutdown("SIGINT"));  // Ctrl + C

    // ── Unhandled errors ─────────────────────────────────────────────────────
    // Catch any promise rejections or thrown errors that were never caught
    // Without these, Node just prints a warning and keeps running in a broken state
    process.on("unhandledRejection", (reason) => {
      console.error("🔴  Unhandled Promise Rejection:", reason);
    });

    process.on("uncaughtException", (error) => {
      console.error("🔴  Uncaught Exception:", error.message);
      shutdown("uncaughtException");
    });

  } catch (error) {
    console.error("❌  Startup error:", error.message);
    process.exit(1); // exit with failure code so the OS knows it crashed
  }
};

startServer();

