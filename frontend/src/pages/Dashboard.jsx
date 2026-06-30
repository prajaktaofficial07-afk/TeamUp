import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Briefcase, PlusCircle, ArrowRight, Activity, Award } from "lucide-react";
import { API_BASE_URL } from "../config";
import "../styles/Dashboard.css";
import Skeleton from "../components/Skeleton";

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ createdCount: 0, joinedCount: 0, pendingCount: 0 });
  const [recommended, setRecommended] = useState([]);
  const [userName, setUserName] = useState("User");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const loadDashboardData = async () => {
      try {
        setLoading(true);

        // 1. Fetch User Profile (to get their skills)
        const profileRes = await fetch(`${API_BASE_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        let userSkills = [];
        if (profileRes.ok) {
          const profile = await profileRes.json();
          setUserName(profile.fullName || "User");
          userSkills = profile.skills || [];
        } else if (profileRes.status === 404) {
          navigate("/profile-setup");
          return;
        } else {
          const storedUser = localStorage.getItem("user");
          if (storedUser) {
            const user = JSON.parse(storedUser);
            setUserName(user.fullName || "User");
          }
        }

        // 2. Fetch User Stats
        const statsRes = await fetch(`${API_BASE_URL}/api/projects/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        // 3. Fetch All Projects (to calculate match scores)
        const projectsRes = await fetch(`${API_BASE_URL}/api/projects`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (projectsRes.ok) {
          const projects = await projectsRes.json();

          // Calculate match scores
          const calculated = projects.map((proj) => {
            if (!proj.skills || proj.skills.length === 0) {
              return { ...proj, matchScore: 100 };
            }

            const matchingSkills = proj.skills.filter((skill) =>
              userSkills.some((us) => us.toLowerCase() === skill.toLowerCase())
            );
            const score = Math.round((matchingSkills.length / proj.skills.length) * 100);
            return { ...proj, matchScore: score };
          });

          // Sort by match score (highest first) and take the top 3
          calculated.sort((a, b) => b.matchScore - a.matchScore);
          setRecommended(calculated.slice(0, 3));
        }
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="dashboard-page animate-fade-in">
        {/* Intro Skeleton */}
        <section className="dashboard-welcome" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <Skeleton type="rect" width="240px" height="32px" />
          <Skeleton type="text" width="360px" />
        </section>

        {/* Stats Skeletons */}
        <section className="stats-row">
          {[1, 2, 3].map((i) => (
            <div key={i} className="stat-card" style={{ cursor: "default" }}>
              <Skeleton type="circle" width="56px" height="56px" />
              <div className="stat-card__info" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <Skeleton type="rect" width="40px" height="24px" />
                <Skeleton type="text" width="120px" />
              </div>
            </div>
          ))}
        </section>

        {/* Grid Skeletons */}
        <div className="dashboard-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div className="section-header">
              <Skeleton type="rect" width="180px" height="24px" />
              <Skeleton type="rect" width="80px" height="18px" />
            </div>
            {[1, 2].map((i) => (
              <div key={i} className="skeleton-card-wrapper">
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <Skeleton type="rect" width="200px" height="22px" />
                  <Skeleton type="rect" width="70px" height="20px" />
                </div>
                <Skeleton type="text" />
                <Skeleton type="text" />
                <div style={{ display: "flex", gap: "8px" }}>
                  <Skeleton type="rect" width="60px" height="22px" />
                  <Skeleton type="rect" width="70px" height="22px" />
                </div>
              </div>
            ))}
          </div>

          <div className="activity-section" style={{ cursor: "default" }}>
            <Skeleton type="rect" width="120px" height="20px" />
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {[1, 2].map((i) => (
                <div key={i} style={{ display: "flex", gap: "12px" }}>
                  <Skeleton type="circle" width="32px" height="32px" />
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
                    <Skeleton type="text" />
                    <Skeleton type="text" width="60%" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page animate-fade-in">
      {/* Intro */}
      <section className="dashboard-welcome">
        <h1>Welcome back, {userName.split(" ")[0]}! 👋</h1>
        <p>Here's what is happening with your profile and teams.</p>
      </section>

      {/* Stats Cards Row */}
      <section className="stats-row">
        <div className="stat-card" onClick={() => navigate("/profile")}>
          <div className="stat-card__icon stat-card__icon--blue">
            <Users size={24} />
          </div>
          <div className="stat-card__info">
            <h3>{stats.pendingCount}</h3>
            <p>Join Requests Received</p>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate("/profile")}>
          <div className="stat-card__icon stat-card__icon--green">
            <Briefcase size={24} />
          </div>
          <div className="stat-card__info">
            <h3>{stats.joinedCount}</h3>
            <p>Projects Joined</p>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate("/profile")}>
          <div className="stat-card__icon stat-card__icon--purple">
            <PlusCircle size={24} />
          </div>
          <div className="stat-card__info">
            <h3>{stats.createdCount}</h3>
            <p>Projects Created</p>
          </div>
        </div>
      </section>

      {/* Recommendations & Activity */}
      <div className="dashboard-grid">
        {/* Recommended Projects List */}
        <section className="recommended-section">
          <div className="section-header">
            <h2>Recommended Projects</h2>
            <button className="link-btn" onClick={() => navigate("/browse")}>
              View All <ArrowRight size={16} />
            </button>
          </div>

          <div className="recommendations-list">
            {recommended.length > 0 ? (
              recommended.map((proj) => (
                <div key={proj.id} className="project-compact-card" onClick={() => navigate(`/projects/${proj.id}`)}>
                  <div className="project-compact-card__content">
                    <div className="project-compact-header">
                      <h3>{proj.name}</h3>
                      <div className="match-badge">
                        <Award size={14} />
                        <span>{proj.matchScore}% Match</span>
                      </div>
                    </div>
                    <p className="project-desc-short">
                      {proj.description.length > 120
                        ? proj.description.slice(0, 120) + "..."
                        : proj.description}
                    </p>
                    <div className="project-tags">
                      {proj.skills.slice(0, 4).map((skill, index) => (
                        <span key={index} className="skill-tag">
                          {skill.charAt(0).toUpperCase() + skill.slice(1).replace("-", " ")}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="project-compact-footer">
                    <span className="member-count">
                      👥 {proj.memberCount} / {proj.teamSize} members
                    </span>
                    <button className="btn btn-view">View details</button>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>No projects available to recommend. Create a project to get started!</p>
                <button className="btn btn--primary" onClick={() => navigate("/create-project")}>
                  Create Project
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Recent Activity */}
        <aside className="activity-section">
          <h2>Recent Activity</h2>
          <div className="activity-feed">
            <div className="activity-item">
              <div className="activity-icon activity-icon--req">
                <Users size={16} />
              </div>
              <div className="activity-info">
                <p>
                  <strong>System Info</strong>: You successfully completed your profile configuration.
                </p>
                <span className="activity-time">Just now</span>
              </div>
            </div>

            <div className="activity-item">
              <div className="activity-icon activity-icon--setup">
                <Activity size={16} />
              </div>
              <div className="activity-info">
                <p>
                  Welcome to <strong>TeamUp</strong>! Start by creating or joining custom project teams.
                </p>
                <span className="activity-time">5 minutes ago</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
