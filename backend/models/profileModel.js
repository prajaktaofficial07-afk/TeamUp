const db = require("../config/db");

const Profile = {
  // Upsert user profile (handles profiles, skills, interests, portfolio links in a transaction)
  upsert: (userId, data, callback) => {
    db.getConnection((err, conn) => {
      if (err) return callback(err);

      conn.beginTransaction((err) => {
        if (err) {
          conn.release();
          return callback(err);
        }

        // Check if profile already exists for this user
        const findSql = "SELECT id FROM profiles WHERE user_id = ?";
        conn.query(findSql, [userId], (err, results) => {
          if (err) {
            return conn.rollback(() => {
              conn.release();
              callback(err);
            });
          }

          const exists = results.length > 0;
          const profileId = exists ? results[0].id : null;

          const profileFields = [
            data.college,
            data.branch,
            data.year,
            data.location,
            data.profilePhoto || null,
            data.bio || "",
            data.goal || "find-team",
            data.experience || "Intermediate",
            data.availability || "5 - 10 hours"
          ];

          let upsertSql;
          let queryParams;

          if (exists) {
            upsertSql = `
              UPDATE profiles 
              SET college = ?, branch = ?, year = ?, location = ?, profile_photo = ?, bio = ?, goal = ?, experience_level = ?, availability = ?
              WHERE user_id = ?
            `;
            queryParams = [...profileFields, userId];
          } else {
            upsertSql = `
              INSERT INTO profiles (college, branch, year, location, profile_photo, bio, goal, experience_level, availability, user_id)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            queryParams = [...profileFields, userId];
          }

          conn.query(upsertSql, queryParams, (err, upsertResult) => {
            if (err) {
              return conn.rollback(() => {
                conn.release();
                callback(err);
              });
            }

            const activeProfileId = profileId || upsertResult.insertId;

            // Delete existing linked entities to replace them
            const deleteLinks = "DELETE FROM user_portfolio_links WHERE profile_id = ?";
            const deleteSkills = "DELETE FROM user_skills WHERE profile_id = ?";
            const deleteInterests = "DELETE FROM user_interests WHERE profile_id = ?";

            conn.query(deleteLinks, [activeProfileId], (err) => {
              if (err) {
                return conn.rollback(() => {
                  conn.release();
                  callback(err);
                });
              }

              conn.query(deleteSkills, [activeProfileId], (err) => {
                if (err) {
                  return conn.rollback(() => {
                    conn.release();
                    callback(err);
                  });
                }

                conn.query(deleteInterests, [activeProfileId], (err) => {
                  if (err) {
                    return conn.rollback(() => {
                      conn.release();
                      callback(err);
                    });
                  }

                  // Helper to insert portfolio links
                  const insertLinks = (links, index, cb) => {
                    if (!links || index >= links.length) return cb();
                    const sql = "INSERT INTO user_portfolio_links (profile_id, link_url) VALUES (?, ?)";
                    conn.query(sql, [activeProfileId, links[index]], (err) => {
                      if (err) return cb(err);
                      insertLinks(links, index + 1, cb);
                    });
                  };

                  // Helper to insert skills
                  const insertSkills = (skills, index, cb) => {
                    if (!skills || index >= skills.length) return cb();
                    const sql = "INSERT INTO user_skills (profile_id, skill_name) VALUES (?, ?)";
                    conn.query(sql, [activeProfileId, skills[index]], (err) => {
                      if (err) return cb(err);
                      insertSkills(skills, index + 1, cb);
                    });
                  };

                  // Helper to insert interests
                  const insertInterests = (interests, index, cb) => {
                    if (!interests || index >= interests.length) return cb();
                    const sql = "INSERT INTO user_interests (profile_id, interest_name) VALUES (?, ?)";
                    conn.query(sql, [activeProfileId, interests[index]], (err) => {
                      if (err) return cb(err);
                      insertInterests(interests, index + 1, cb);
                    });
                  };

                  // Execute inserts sequentially
                  insertLinks(data.portfolio, 0, (err) => {
                    if (err) {
                      return conn.rollback(() => {
                        conn.release();
                        callback(err);
                      });
                    }

                    insertSkills(data.skills, 0, (err) => {
                      if (err) {
                        return conn.rollback(() => {
                          conn.release();
                          callback(err);
                        });
                      }

                      insertInterests(data.interests, 0, (err) => {
                        if (err) {
                          return conn.rollback(() => {
                            conn.release();
                            callback(err);
                          });
                        }

                        // Commit the transaction
                        conn.commit((err) => {
                          if (err) {
                            return conn.rollback(() => {
                              conn.release();
                              callback(err);
                            });
                          }
                          conn.release();
                          callback(null, { profileId: activeProfileId });
                        });
                      });
                    });
                  });
                });
              });
            });
          });
        });
      });
    });
  },

  // Retrieve complete profile details
  findByUserId: (userId, callback) => {
    const sql = `
      SELECT p.*, u.full_name 
      FROM profiles p 
      JOIN users u ON p.user_id = u.id 
      WHERE p.user_id = ?
    `;

    db.query(sql, [userId], (err, profileResults) => {
      if (err) return callback(err);
      if (profileResults.length === 0) return callback(null, null);

      const profile = profileResults[0];
      const profileId = profile.id;

      // Query portfolio links
      db.query("SELECT link_url FROM user_portfolio_links WHERE profile_id = ?", [profileId], (err, linkResults) => {
        if (err) return callback(err);

        // Query skills
        db.query("SELECT skill_name FROM user_skills WHERE profile_id = ?", [profileId], (err, skillResults) => {
          if (err) return callback(err);

          // Query interests
          db.query("SELECT interest_name FROM user_interests WHERE profile_id = ?", [profileId], (err, interestResults) => {
            if (err) return callback(err);

            const formattedProfile = {
              userId: profile.user_id,
              fullName: profile.full_name,
              college: profile.college,
              branch: profile.branch,
              year: profile.year,
              location: profile.location,
              profilePhoto: profile.profile_photo,
              bio: profile.bio,
              goal: profile.goal,
              experience: profile.experience_level,
              availability: profile.availability,
              portfolio: linkResults.map((r) => r.link_url),
              skills: skillResults.map((r) => r.skill_name),
              interests: interestResults.map((r) => r.interest_name)
            };

            callback(null, formattedProfile);
          });
        });
      });
    });
  }
};

module.exports = Profile;
