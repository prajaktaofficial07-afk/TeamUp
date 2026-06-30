const Profile = require("../models/profileModel");

// Create or update a profile
exports.upsertProfile = (req, res) => {
  const userId = req.user.id;
  const profileData = req.body;

  // Basic validation for required fields
  if (
    !profileData.college ||
    !profileData.branch ||
    !profileData.year ||
    !profileData.location
  ) {
    return res.status(400).json({
      message: "College, branch, year, and location are required."
    });
  }

  Profile.upsert(userId, profileData, (err, result) => {
    if (err) {
      console.error("Error saving profile details:", err);
      return res.status(500).json({
        message: "Failed to save profile details."
      });
    }

    res.status(200).json({
      message: "Profile saved successfully.",
      profileId: result.profileId
    });
  });
};

// Retrieve a user's own profile
exports.getProfile = (req, res) => {
  const userId = req.user.id;

  Profile.findByUserId(userId, (err, profile) => {
    if (err) {
      console.error("Error retrieving profile:", err);
      return res.status(500).json({
        message: "Failed to retrieve profile details."
      });
    }

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found."
      });
    }

    res.status(200).json(profile);
  });
};
