// api/src/server.js
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

// Import routes
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const reflectionRoutes = require("./routes/reflections");
const insightRoutes = require("./routes/insights");
const resourceRoutes = require("./routes/resources");

const app = express();

// ========================
// CONFIG
// ========================
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET is missing in environment variables");
  process.exit(1);
}

if (!process.env.MONGODB_URI) {
  console.error("❌ MONGODB_URI is missing in environment variables");
  process.exit(1);
}

// ========================
// RATE LIMITING
// ========================
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: NODE_ENV === "production" ? 100 : 500,
  message: {
    success: false,
    error: "Too many requests, please try again later.",
  },
});

const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: NODE_ENV === "production" ? 10 : 50,
  message: {
    success: false,
    error: "Too many login attempts, please try again later.",
  },
});

// ========================
// MIDDLEWARE
// ========================
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin:
      NODE_ENV === "production"
        ? (process.env.CLIENT_URL || "").split(",").filter(Boolean)
        : ["http://localhost:3000"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));

app.use("/api", apiLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// ========================
// DATABASE
// ========================
const connectDB = async () => {
  try {
    console.log("🔌 Connecting to MongoDB...");

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`✅ Database: ${conn.connection.name}`);
    console.log(`✅ Environment: ${NODE_ENV}`);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};

// ========================
// HEALTH / INFO
// ========================
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Empathica API is running",
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: process.uptime(),
  });
});

app.get("/api/info", (req, res) => {
  res.status(200).json({
    success: true,
    app: {
      name: "Empathica",
      version: "1.0.0",
      environment: NODE_ENV,
      node: process.version,
    },
    features: {
      authentication: true,
      users: true,
      reflections: true,
      insights: true,
      resources: true,
    },
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
      reflections: "/api/reflections",
      insights: "/api/insights",
      resources: "/api/resources",
    },
  });
});

// ========================
// API ROUTES
// ========================
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/reflections", reflectionRoutes);
app.use("/api/insights", insightRoutes);
app.use("/api/resources", resourceRoutes);

// ========================
// ROOT ROUTE
// ========================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Empathica API",
  });
});

// ========================
// 404 HANDLER
// ========================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.originalUrl}`,
  });
});

// ========================
// GLOBAL ERROR HANDLER
// ========================
app.use((err, req, res, next) => {
  console.error("❌ Server error:", err);

  res.status(err.status || 500).json({
    success: false,
    error: err.message || "Internal server error",
  });
});

// ========================
// START SERVER
// ========================
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 API URL: http://localhost:${PORT}`);
  });
};

startServer();

module.exports = app;