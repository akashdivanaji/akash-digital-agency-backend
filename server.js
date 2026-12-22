const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// ==========================================
// ENVIRONMENT CONFIGURATION
// ==========================================

const envPath = path.join(__dirname, ".env");
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.warn("Warning: .env file not loaded:", result.error.message);
} else {
  console.log("Environment variables loaded successfully");
}

console.log("Backend directory:", __dirname);
console.log("Server file:", __filename);

// ==========================================
// EXPRESS APP
// ==========================================

const app = express();

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean),
  "http://localhost:5173",
  "http://localhost:3000",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/$/, "");

      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      console.warn("CORS blocked origin:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// ==========================================
// BODY PARSING
// ==========================================

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// ==========================================
// STATIC FILES
// ==========================================

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Akash Digital Agency API is running",
    environment: process.env.NODE_ENV || "development",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    server: "running",
    database: databaseConnected ? "connected" : "disconnected",
  });
});

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/auth", require("./routes/auth"));
app.use("/api/settings", require("./routes/settings"));
app.use("/api/upload", require("./routes/upload"));
app.use("/api/services", require("./routes/services"));
app.use("/api/case-studies", require("./routes/caseStudies"));
app.use("/api/posts", require("./routes/posts"));
app.use("/api/contact", require("./routes/contact"));
app.use("/api/plans", require("./routes/plans"));
app.use("/api/payments", require("./routes/payments"));

// ==========================================
// TESTIMONIALS API
// ==========================================

console.log("Loading testimonials router...");
const testimonialsRouter = require("./routes/testimonials");
app.use("/api/testimonials", testimonialsRouter);
console.log("Testimonials router registered successfully");

// ==========================================
// VIDEO FEEDBACKS API
// ==========================================

console.log("Loading video feedbacks router...");
const videoFeedbacksRouter = require("./routes/videoFeedbacks");
app.use("/api/video-feedbacks", videoFeedbacksRouter);
console.log("Video feedbacks router registered successfully");

// ==========================================
// ROUTE VERIFICATION HELPERS
// ==========================================

app.get("/api/testimonials-status", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Testimonials router is registered",
    endpoint: "/api/testimonials",
    methods: ["GET", "POST", "PUT", "DELETE"],
  });
});

app.get("/api/video-feedbacks-status", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Video feedbacks router is registered",
    endpoint: "/api/video-feedbacks",
    methods: ["GET", "POST", "PUT", "DELETE"],
  });
});

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  console.warn("404 ROUTE NOT FOUND:", req.method, req.originalUrl);

  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error("Server error:", err.message);

  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
    });
  }

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "CORS blocked this origin",
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message || "Server error",
  });
});

// ==========================================
// DATABASE + SERVER STARTUP
// ==========================================

let server;

async function start() {
  try {
    console.log("");
    console.log("========================================");
    console.log("Starting Akash Digital Agency API");
    console.log("========================================");

    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error("MONGO_URI is missing. Configure it in backend/.env");
    }

    console.log("Connecting to MongoDB...");

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected successfully");

    const PORT = process.env.PORT || 5000;

    server = app.listen(PORT, () => {
      console.log("");
      console.log("========================================");
      console.log("AKASH DIGITAL AGENCY BACKEND STARTED");
      console.log("========================================");
      console.log(`Server running on port: ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log("");
      console.log("Registered API routes:");
      console.log("Auth            : /api/auth");
      console.log("Settings        : /api/settings");
      console.log("Upload          : /api/upload");
      console.log("Services        : /api/services");
      console.log("Case Studies    : /api/case-studies");
      console.log("Posts           : /api/posts");
      console.log("Contact         : /api/contact");
      console.log("Plans           : /api/plans");
      console.log("Payments        : /api/payments");
      console.log("Testimonials    : /api/testimonials");
      console.log("Video Feedbacks : /api/video-feedbacks");
      console.log("");
      console.log("Verification:");
      console.log("Testimonials status    : /api/testimonials-status");
      console.log("Video feedbacks status : /api/video-feedbacks-status");
      console.log("========================================");
    });

    server.on("error", (error) => {
      console.error("HTTP server error:", error.message);
    });
  } catch (err) {
    console.error("STARTUP ERROR:", err.message);
    process.exit(1);
  }
}

// ==========================================
// GRACEFUL SHUTDOWN
// ==========================================

let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) return reject(error);
          resolve();
        });
      });
    }

    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }

    console.log("Server stopped successfully");
    console.log("MongoDB connection closed");

    process.exit(0);
  } catch (error) {
    console.error("Shutdown error:", error.message);
    process.exit(1);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// ==========================================
// START APPLICATION
// ==========================================

start();