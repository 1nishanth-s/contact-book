const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dns = require("dns");
require("dotenv").config();

// Ensure reliable DNS resolution for MongoDB Atlas SRV connection strings
try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // Fall back to default system DNS if custom servers cannot be set
}

const contactRoutes = require("./routes/ContactRoutes");

const app = express();
const port = process.env.PORT || 5000;

// Use MONGODB_URI (with fallback to MONGO_URI if set during transition)
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

if (!mongoUri) {
  console.error("Backend startup failed: MONGODB_URI is not configured.");
  process.exit(1);
}

// Middleware
const allowedOrigins = new Set([
  "http://localhost:5173",
  "https://contact-book-pink.vercel.app",
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS"));
    },
  })
);
app.use(express.json());

// Routes
app.use("/api/contacts", contactRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Contact Book API is running");
});

// Helper to sanitize logs and prevent database credential exposure
const sanitizeErrorMessage = (message) => {
  if (typeof message !== "string") return message;
  return message.replace(/:([^:@]+)@/, ":****@");
};

// MongoDB connection: server starts only after the database connection succeeds
mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("MongoDB connected successfully");

    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error(
      "Backend startup failed: MongoDB connection failed:",
      sanitizeErrorMessage(error?.message || "Unknown error")
    );
    process.exit(1);
  });
