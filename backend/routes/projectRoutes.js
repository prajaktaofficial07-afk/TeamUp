const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  createProject,
  getProjects,
  getProject,
  requestJoin,
  getOwnerRequests,
  handleRequest,
  getUserStats,
  getProjectMessages,
  postProjectMessage,
  removeMember
} = require("../controllers/projectController");

// Get dashboard profile statistics (needs to be placed before /:id)
router.get("/stats", authMiddleware, getUserStats);

// Get join requests sent to the user's projects (needs to be placed before /:id)
router.get("/owner/requests", authMiddleware, getOwnerRequests);

// Create new project
router.post("/", authMiddleware, createProject);

// List all projects
router.get("/", authMiddleware, getProjects);

// Get a single project's details
router.get("/:id", authMiddleware, getProject);

// Request to join a project
router.post("/:id/request", authMiddleware, requestJoin);

// Approve or reject a join request
router.put("/requests/:id", authMiddleware, handleRequest);

// Project Workspace Messages / Chat
router.get("/:id/messages", authMiddleware, getProjectMessages);
router.post("/:id/messages", authMiddleware, postProjectMessage);

// Remove teammate from project and delete their chat history
router.delete("/:id/members/:userId", authMiddleware, removeMember);

module.exports = router;
