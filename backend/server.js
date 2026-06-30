require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const projectRoutes = require("./routes/projectRoutes");

const app = express();

// Middleware
if (!process.env.FRONTEND_URL) {
  console.warn("⚠️ WARNING: FRONTEND_URL is not set in environment. Defaulting CORS origin to http://localhost:5173. Ensure FRONTEND_URL is configured in production!");
}

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/projects", projectRoutes);
// Test route
app.get("/", (req, res) => {
  res.send("TeamUp backend is running 🚀");
});

app.get("/api/test", (req, res) => {
  res.json({ message: "Backend connected successfully 🔥" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});