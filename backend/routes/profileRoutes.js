const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { upsertProfile, getProfile } = require("../controllers/profileController");

// Retrieve own profile details
router.get("/", authMiddleware, getProfile);

// Create or update own profile details
router.post("/", authMiddleware, upsertProfile);

// Legacy test endpoint
router.get("/me", authMiddleware, (req, res) => {
  res.json({
    message: "Protected route accessed successfully",
    user: req.user,
  });
});

module.exports = router;