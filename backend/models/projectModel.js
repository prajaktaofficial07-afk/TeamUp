const db = require("../config/db");

const Project = {
  // Create a new project and assign its skills
  create: (ownerId, data, callback) => {
    db.getConnection((err, conn) => {
      if (err) return callback(err);

      conn.beginTransaction((err) => {
        if (err) {
          conn.release();
          return callback(err);
        }

        const sql = `
          INSERT INTO projects (owner_id, name, description, team_size, duration, mode) 
          VALUES (?, ?, ?, ?, ?, ?)
        `;

        conn.query(
          sql,
          [
            ownerId,
            data.name,
            data.description,
            data.teamSize || 4,
            data.duration || "2 Months",
            data.mode || "Hybrid",
          ],
          (err, result) => {
            if (err) {
              return conn.rollback(() => {
                conn.release();
                callback(err);
              });
            }

            const projectId = result.insertId;

            // Helper function to insert skills sequentially
            const insertSkills = (skills, index, cb) => {
              if (!skills || index >= skills.length) return cb();
              conn.query(
                "INSERT INTO project_skills (project_id, skill_name) VALUES (?, ?)",
                [projectId, skills[index]],
                (err) => {
                  if (err) return cb(err);
                  insertSkills(skills, index + 1, cb);
                }
              );
            };

            insertSkills(data.skills, 0, (err) => {
              if (err) {
                return conn.rollback(() => {
                  conn.release();
                  callback(err);
                });
              }

              // Auto-add the owner as the first project member
              conn.query(
                "INSERT INTO project_members (project_id, user_id) VALUES (?, ?)",
                [projectId, ownerId],
                (err) => {
                  if (err) {
                    return conn.rollback(() => {
                      conn.release();
                      callback(err);
                    });
                  }

                  conn.commit((err) => {
                    if (err) {
                      return conn.rollback(() => {
                        conn.release();
                        callback(err);
                      });
                    }
                    conn.release();
                    callback(null, { projectId });
                  });
                }
              );
            });
          }
        );
      });
    });
  },

  // Get all projects with skills list and current members count
  getAll: (callback) => {
    const sql = `
      SELECT p.*, u.full_name AS owner_name 
      FROM projects p 
      JOIN users u ON p.owner_id = u.id 
      ORDER BY p.created_at DESC
    `;

    db.query(sql, (err, projects) => {
      if (err) return callback(err);
      if (projects.length === 0) return callback(null, []);

      let processed = 0;
      const formattedProjects = [];

      projects.forEach((proj) => {
        // Get skills
        db.query(
          "SELECT skill_name FROM project_skills WHERE project_id = ?",
          [proj.id],
          (err, skillResults) => {
            if (err) return callback(err);

            // Get current member count
            db.query(
              "SELECT COUNT(*) AS count FROM project_members WHERE project_id = ?",
              [proj.id],
              (err, countResults) => {
                if (err) return callback(err);

                formattedProjects.push({
                  id: proj.id,
                  ownerId: proj.owner_id,
                  ownerName: proj.owner_name,
                  name: proj.name,
                  description: proj.description,
                  teamSize: proj.team_size,
                  duration: proj.duration,
                  mode: proj.mode,
                  createdAt: proj.created_at,
                  skills: skillResults.map((s) => s.skill_name),
                  memberCount: countResults[0].count,
                });

                processed++;
                if (processed === projects.length) {
                  // Sort by creation date descending
                  formattedProjects.sort((a, b) => b.createdAt - a.createdAt);
                  callback(null, formattedProjects);
                }
              }
            );
          }
        );
      });
    });
  },

  // Get a single project with details, required skills, and member list profiles
  findById: (projectId, callback) => {
    const sql = `
      SELECT p.*, u.full_name AS owner_name 
      FROM projects p 
      JOIN users u ON p.owner_id = u.id 
      WHERE p.id = ?
    `;

    db.query(sql, [projectId], (err, results) => {
      if (err) return callback(err);
      if (results.length === 0) return callback(null, null);

      const proj = results[0];

      db.query(
        "SELECT skill_name FROM project_skills WHERE project_id = ?",
        [projectId],
        (err, skillResults) => {
          if (err) return callback(err);

          // Get detailed list of members
          const memberSql = `
            SELECT pm.joined_at, u.id AS user_id, u.full_name, pr.college, pr.branch, pr.profile_photo 
            FROM project_members pm
            JOIN users u ON pm.user_id = u.id
            LEFT JOIN profiles pr ON u.id = pr.user_id
            WHERE pm.project_id = ?
          `;

          db.query(memberSql, [projectId], (err, memberResults) => {
            if (err) return callback(err);

            callback(null, {
              id: proj.id,
              ownerId: proj.owner_id,
              ownerName: proj.owner_name,
              name: proj.name,
              description: proj.description,
              teamSize: proj.team_size,
              duration: proj.duration,
              mode: proj.mode,
              createdAt: proj.created_at,
              skills: skillResults.map((s) => s.skill_name),
              members: memberResults.map((m) => ({
                userId: m.user_id,
                fullName: m.full_name,
                college: m.college || "",
                branch: m.branch || "",
                profilePhoto: m.profile_photo || null,
                joinedAt: m.joined_at,
              })),
            });
          });
        }
      );
    });
  },

  // Submit request to join a project
  joinRequest: (projectId, userId, callback) => {
    const sql = "INSERT INTO join_requests (project_id, user_id, status) VALUES (?, ?, 'Pending')";
    db.query(sql, [projectId, userId], callback);
  },

  // Fetch pending requests for projects owned by specific user
  getRequestsByOwner: (ownerId, callback) => {
    const sql = `
      SELECT jr.*, p.name AS project_name, u.full_name AS requester_name, pr.college, pr.branch, pr.profile_photo
      FROM join_requests jr
      JOIN projects p ON jr.project_id = p.id
      JOIN users u ON jr.user_id = u.id
      LEFT JOIN profiles pr ON u.id = pr.user_id
      WHERE p.owner_id = ? AND jr.status = 'Pending'
      ORDER BY jr.created_at DESC
    `;
    db.query(sql, [ownerId], callback);
  },

  // Approve or Reject a join request
  updateRequestStatus: (requestId, status, callback) => {
    db.getConnection((err, conn) => {
      if (err) return callback(err);

      conn.beginTransaction((err) => {
        if (err) {
          conn.release();
          return callback(err);
        }

        conn.query(
          "UPDATE join_requests SET status = ? WHERE id = ?",
          [status, requestId],
          (err) => {
            if (err) {
              return conn.rollback(() => {
                conn.release();
                callback(err);
              });
            }

            if (status === "Approved") {
              // Find request data to add user to project_members
              conn.query(
                "SELECT project_id, user_id FROM join_requests WHERE id = ?",
                [requestId],
                (err, results) => {
                  if (err || results.length === 0) {
                    return conn.rollback(() => {
                      conn.release();
                      callback(err || new Error("Join request not found."));
                    });
                  }

                  const { project_id, user_id } = results[0];

                  conn.query(
                    "INSERT IGNORE INTO project_members (project_id, user_id) VALUES (?, ?)",
                    [project_id, user_id],
                    (err) => {
                      if (err) {
                        return conn.rollback(() => {
                          conn.release();
                          callback(err);
                        });
                      }

                      conn.commit((err) => {
                        if (err) {
                          return conn.rollback(() => {
                            conn.release();
                            callback(err);
                          });
                        }
                        conn.release();
                        callback(null);
                      });
                    }
                  );
                }
              );
            } else {
              conn.commit((err) => {
                if (err) {
                  return conn.rollback(() => {
                    conn.release();
                    callback(err);
                  });
                }
                conn.release();
                callback(null);
              });
            }
          }
        );
      });
    });
  },

  // Get project statistics count for dashboard metrics
  getUserStats: (userId, callback) => {
    // Projects created count
    db.query(
      "SELECT COUNT(*) AS createdCount FROM projects WHERE owner_id = ?",
      [userId],
      (err, createdRes) => {
        if (err) return callback(err);

        // Projects joined count (excluding ones owned by the user)
        db.query(
          `
          SELECT COUNT(*) AS joinedCount 
          FROM project_members 
          WHERE user_id = ? AND project_id NOT IN (SELECT id FROM projects WHERE owner_id = ?)
          `,
          [userId, userId],
          (err, joinedRes) => {
            if (err) return callback(err);

            // Incoming join requests pending count
            const reqSql = `
              SELECT COUNT(*) AS pendingCount 
              FROM join_requests jr 
              JOIN projects p ON jr.project_id = p.id 
              WHERE p.owner_id = ? AND jr.status = 'Pending'
            `;

            db.query(reqSql, [userId], (err, pendingRes) => {
              if (err) return callback(err);

              callback(null, {
                createdCount: createdRes[0].createdCount,
                joinedCount: joinedRes[0].joinedCount,
                pendingCount: pendingRes[0].pendingCount,
              });
            });
          }
        );
      }
    );
  },

  // Add message to project chat workspace
  addMessage: (projectId, userId, message, fileData, fileName, fileType, callback) => {
    const sql = "INSERT INTO project_messages (project_id, user_id, message, file_data, file_name, file_type) VALUES (?, ?, ?, ?, ?, ?)";
    db.query(sql, [projectId, userId, message || null, fileData || null, fileName || null, fileType || null], callback);
  },

  // Retrieve chat workspace message threads
  getMessages: (projectId, callback) => {
    const sql = `
      SELECT pm.*, u.full_name AS senderName, pr.profile_photo AS senderPhoto
      FROM project_messages pm
      JOIN users u ON pm.user_id = u.id
      LEFT JOIN profiles pr ON u.id = pr.user_id
      WHERE pm.project_id = ?
      ORDER BY pm.created_at ASC
    `;
    db.query(sql, [projectId], callback);
  },

  // Remove a teammate from project, along with their messages and join request
  removeMember: (projectId, userId, callback) => {
    db.getConnection((err, conn) => {
      if (err) return callback(err);

      conn.beginTransaction((err) => {
        if (err) {
          conn.release();
          return callback(err);
        }

        // Delete from project_members
        conn.query(
          "DELETE FROM project_members WHERE project_id = ? AND user_id = ?",
          [projectId, userId],
          (err) => {
            if (err) {
              return conn.rollback(() => {
                conn.release();
                callback(err);
              });
            }

            // Delete user's messages for this project
            conn.query(
              "DELETE FROM project_messages WHERE project_id = ? AND user_id = ?",
              [projectId, userId],
              (err) => {
                if (err) {
                  return conn.rollback(() => {
                    conn.release();
                    callback(err);
                  });
                }

                // Delete join request to allow re-requesting in the future
                conn.query(
                  "DELETE FROM join_requests WHERE project_id = ? AND user_id = ?",
                  [projectId, userId],
                  (err) => {
                    if (err) {
                      return conn.rollback(() => {
                        conn.release();
                        callback(err);
                      });
                    }

                    conn.commit((err) => {
                      if (err) {
                        return conn.rollback(() => {
                          conn.release();
                          callback(err);
                        });
                      }
                      conn.release();
                      callback(null);
                    });
                  }
                );
              }
            );
          }
        );
      });
    });
  },
};

module.exports = Project;
