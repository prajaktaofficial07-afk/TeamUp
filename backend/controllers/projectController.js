const Project = require("../models/projectModel");
const db = require("../config/db");

// Create a new project
exports.createProject = (req, res) => {
  const ownerId = req.user.id;
  const { name, description, skills, teamSize, duration, mode } = req.body;

  if (!name || !description || !skills || !Array.isArray(skills) || skills.length === 0) {
    return res.status(400).json({
      message: "Project name, description, and at least one required skill are required."
    });
  }

  Project.create(ownerId, { name, description, skills, teamSize, duration, mode }, (err, result) => {
    if (err) {
      console.error("Error creating project:", err);
      return res.status(500).json({
        message: "Failed to create project.",
        error: err.message
      });
    }
    res.status(201).json({
      message: "Project created successfully.",
      projectId: result.projectId
    });
  });
};

// Retrieve all projects
exports.getProjects = (req, res) => {
  Project.getAll((err, projects) => {
    if (err) {
      console.error("Error fetching projects:", err);
      return res.status(500).json({
        message: "Failed to retrieve projects.",
        error: err.message
      });
    }
    res.status(200).json(projects);
  });
};

// Retrieve details for a single project
exports.getProject = (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;

  Project.findById(projectId, (err, project) => {
    if (err) {
      console.error("Error fetching project details:", err);
      return res.status(500).json({
        message: "Failed to retrieve project details.",
        error: err.message
      });
    }

    if (!project) {
      return res.status(404).json({
        message: "Project not found."
      });
    }

    // Check if current user has a join request status
    const sql = "SELECT status FROM join_requests WHERE project_id = ? AND user_id = ?";
    db.query(sql, [projectId, userId], (err, results) => {
      if (err) {
        console.error("Error checking join request status:", err);
        project.requestStatus = "";
      } else {
        project.requestStatus = results.length > 0 ? results[0].status : "";
      }
      res.status(200).json(project);
    });
  });
};

// Submit request to join a project
exports.requestJoin = (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;

  // Verify they aren't requesting to join their own project
  Project.findById(projectId, (err, project) => {
    if (err) {
      return res.status(500).json({ message: "Error verifying project.", error: err.message });
    }
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }
    if (project.ownerId === userId) {
      return res.status(400).json({ message: "You are the creator of this project." });
    }

    // Check if already a member
    const isMember = project.members.some((m) => m.userId === userId);
    if (isMember) {
      return res.status(400).json({ message: "You are already a member of this project." });
    }

    Project.joinRequest(projectId, userId, (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({
            message: "You have already requested to join this project."
          });
        }
        console.error("Error submitting join request:", err);
        return res.status(500).json({
          message: "Failed to send join request.",
          error: err.message
        });
      }
      res.status(201).json({
        message: "Join request submitted successfully."
      });
    });
  });
};

// Get requests for owner's projects
exports.getOwnerRequests = (req, res) => {
  const ownerId = req.user.id;

  Project.getRequestsByOwner(ownerId, (err, requests) => {
    if (err) {
      console.error("Error fetching owner join requests:", err);
      return res.status(500).json({
        message: "Failed to retrieve requests.",
        error: err.message
      });
    }
    res.status(200).json(requests);
  });
};

// Approve or reject requests
exports.handleRequest = (req, res) => {
  const requestId = req.params.id;
  const { status } = req.body; // 'Approved' or 'Rejected'

  if (status !== "Approved" && status !== "Rejected") {
    return res.status(400).json({
      message: "Status must be either 'Approved' or 'Rejected'."
    });
  }

  // Verify that the logged-in user is the owner of the project related to this join request
  const checkOwnerSql = `
    SELECT p.owner_id 
    FROM join_requests jr
    JOIN projects p ON jr.project_id = p.id
    WHERE jr.id = ?
  `;

  db.query(checkOwnerSql, [requestId], (err, results) => {
    if (err) {
      console.error("Error verifying request ownership:", err);
      return res.status(500).json({
        message: "Failed to process request.",
        error: err.message
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Join request not found."
      });
    }

    if (results[0].owner_id !== req.user.id) {
      return res.status(403).json({
        message: "You are not authorized to handle this join request."
      });
    }

    Project.updateRequestStatus(requestId, status, (err) => {
      if (err) {
        console.error("Error updating request status:", err);
        return res.status(500).json({
          message: "Failed to process request.",
          error: err.message
        });
      }
      res.status(200).json({
        message: `Join request successfully ${status.toLowerCase()}d.`
      });
    });
  });
};

// Get dashboard statistics
exports.getUserStats = (req, res) => {
  const userId = req.user.id;

  Project.getUserStats(userId, (err, stats) => {
    if (err) {
      console.error("Error fetching user statistics:", err);
      return res.status(500).json({
        message: "Failed to fetch user statistics.",
        error: err.message
      });
    }
    res.status(200).json(stats);
  });
};

// Get chat workspace messages
exports.getProjectMessages = (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;

  Project.findById(projectId, (err, project) => {
    if (err || !project) {
      return res.status(404).json({ message: "Project not found." });
    }

    const isMember = project.members.some((m) => m.userId === userId);
    const isOwner = project.ownerId === userId;

    if (!isMember && !isOwner) {
      return res.status(403).json({ message: "Only team members or owners can access the workspace chat." });
    }

    Project.getMessages(projectId, (err, messages) => {
      if (err) {
        console.error("Error retrieving workspace messages:", err);
        return res.status(500).json({ message: "Failed to load messages." });
      }
      res.status(200).json(messages);
    });
  });
};

// Post message to chat workspace
exports.postProjectMessage = (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;
  const { message, fileData, fileName, fileType } = req.body;

  const hasMessage = message && message.trim();
  const hasFile = fileData && fileName;

  if (!hasMessage && !hasFile) {
    return res.status(400).json({ message: "Message or file attachment is required." });
  }

  Project.findById(projectId, (err, project) => {
    if (err || !project) {
      return res.status(404).json({ message: "Project not found." });
    }

    const isMember = project.members.some((m) => m.userId === userId);
    const isOwner = project.ownerId === userId;

    if (!isMember && !isOwner) {
      return res.status(403).json({ message: "Only team members or owners can post messages." });
    }

    const trimmedMsg = hasMessage ? message.trim() : null;

    Project.addMessage(projectId, userId, trimmedMsg, fileData, fileName, fileType, (err) => {
      if (err) {
        console.error("Error sending workspace message:", err);
        return res.status(500).json({ message: "Failed to send message." });
      }
      res.status(201).json({ message: "Message sent successfully." });
    });
  });
};

// Remove a member from the project and clean up their data
exports.removeMember = (req, res) => {
  const projectId = req.params.id;
  const targetUserId = req.params.userId;
  const currentUserId = req.user.id;

  // 1. Verify project exists
  Project.findById(projectId, (err, project) => {
    if (err || !project) {
      return res.status(404).json({ message: "Project not found." });
    }

    // 2. Verify that the requesting user is the project owner
    if (project.ownerId !== currentUserId) {
      return res.status(403).json({ message: "Only the project owner can remove team members." });
    }

    // 3. Verify that the owner is not trying to remove themselves
    if (String(targetUserId) === String(currentUserId)) {
      return res.status(400).json({ message: "Project owners cannot remove themselves from the project." });
    }

    // 4. Verify that the target user is actually a member of the project
    const isMember = project.members.some((m) => String(m.userId) === String(targetUserId));
    if (!isMember) {
      return res.status(400).json({ message: "The specified user is not a member of this project." });
    }

    // 5. Remove member from database, delete messages and clear join requests
    Project.removeMember(projectId, targetUserId, (err) => {
      if (err) {
        console.error("Error removing project member:", err);
        return res.status(500).json({ message: "Failed to remove member." });
      }
      res.status(200).json({ message: "Teammate removed and their messages deleted successfully." });
    });
  });
};
