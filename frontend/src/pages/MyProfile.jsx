import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Edit2, Award, Heart, GraduationCap, MapPin, Calendar } from "lucide-react";
import { API_BASE_URL } from "../config";
import "../styles/MyProfile.css";
import Skeleton from "../components/Skeleton";

export default function MyProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ createdCount: 0, joinedCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const loadProfileData = async () => {
      try {
        setLoading(true);

        // 1. Fetch profile details
        const profileRes = await fetch(`${API_BASE_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (profileRes.ok) {
          const data = await profileRes.json();
          setProfile(data);
        } else {
          // If no profile setup is done yet, redirect
          navigate("/profile-setup");
          return;
        }

        // 2. Fetch user stats
        const statsRes = await fetch(`${API_BASE_URL}/api/projects/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="my-profile-page animate-fade-in">
        {/* Profile Hero Skeleton */}
        <div className="profile-hero-card">
          <div className="profile-identity">
            <Skeleton type="circle" width="96px" height="96px" />
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <Skeleton type="rect" width="220px" height="26px" />
              <Skeleton type="text" width="140px" />
              <div style={{ display: "flex", gap: "12px", marginTop: "4px" }}>
                <Skeleton type="text" width="160px" />
                <Skeleton type="text" width="120px" />
              </div>
            </div>
          </div>
          <Skeleton type="rect" width="120px" height="40px" />
        </div>

        {/* Profile Details Grid Skeletons */}
        <div className="profile-details-grid">
          <div className="profile-main-content">
            <div className="profile-section-card">
              <Skeleton type="rect" width="120px" height="20px" style={{ marginBottom: "12px" }} />
              <Skeleton type="text" />
              <Skeleton type="text" />
              <Skeleton type="text" width="70%" />
            </div>
            <div className="profile-section-card">
              <Skeleton type="rect" width="180px" height="20px" style={{ marginBottom: "16px" }} />
              <div className="project-stats-grid">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="project-stat-box">
                    <Skeleton type="rect" width="40px" height="28px" />
                    <Skeleton type="text" width="80px" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="profile-sidebar-content">
            <div className="profile-section-card">
              <Skeleton type="rect" width="100px" height="20px" style={{ marginBottom: "16px" }} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} type="rect" width="70px" height="24px" style={{ borderRadius: "20px" }} />
                ))}
              </div>
            </div>
            <div className="profile-section-card">
              <Skeleton type="rect" width="100px" height="20px" style={{ marginBottom: "16px" }} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} type="rect" width="80px" height="24px" style={{ borderRadius: "20px" }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-profile-page animate-fade-in">
      {/* Profile Header Hero Card */}
      <div className="profile-hero-card">
        <div className="profile-identity">
          <div className="profile-photo-container">
            {profile.profilePhoto ? (
              <img src={profile.profilePhoto} alt={profile.fullName} />
            ) : (
              <span className="avatar-placeholder">{profile.fullName.charAt(0)}</span>
            )}
          </div>

          <div className="profile-headline">
            <h1>{profile.fullName}</h1>
            <p className="profile-sub">{profile.branch} • {profile.year}</p>
            <div className="profile-meta-locations">
              <span className="meta-loc"><GraduationCap size={16} /> {profile.college}</span>
              <span className="meta-loc"><MapPin size={16} /> {profile.location}</span>
            </div>
          </div>
        </div>

        <button className="btn btn--secondary edit-profile-btn" onClick={() => navigate("/profile-setup")}>
          <Edit2 size={16} /> Edit Profile
        </button>
      </div>

      {/* Profile Details Layout Grid */}
      <div className="profile-details-grid">
        {/* Left Side: Bio & Statistics */}
        <div className="profile-main-content">
          {/* About Me Bio */}
          <div className="profile-section-card">
            <h2>About Me</h2>
            <p className="bio-text">{profile.bio || "No biography provided yet. Click 'Edit Profile' to add one!"}</p>
          </div>

          {/* Projects Statistics Card */}
          <div className="profile-section-card">
            <h2>Projects Summary</h2>
            <div className="project-stats-grid">
              <div className="project-stat-box">
                <span className="stat-number">{stats.joinedCount}</span>
                <span className="stat-label">Joined Projects</span>
              </div>
              <div className="project-stat-box">
                <span className="stat-number">{stats.createdCount}</span>
                <span className="stat-label">Created Projects</span>
              </div>
              <div className="project-stat-box">
                <span className="stat-time"><Calendar size={22} /></span>
                <span className="stat-label">Active Member</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Skills & Interests lists */}
        <div className="profile-sidebar-content">
          {/* Skills checklist */}
          <div className="profile-section-card">
            <h2 className="section-title-with-icon">
              <Award size={18} className="icon-skills" /> Skills
            </h2>
            <div className="profile-tags-list">
              {profile.skills && profile.skills.length > 0 ? (
                profile.skills.map((skill, idx) => (
                  <span key={idx} className="profile-tag-item skill-tag-item">
                    {skill.charAt(0).toUpperCase() + skill.slice(1).replace("-", " ")}
                  </span>
                ))
              ) : (
                <span className="empty-text">No skills added yet.</span>
              )}
            </div>
          </div>

          {/* Interests checklist */}
          <div className="profile-section-card">
            <h2 className="section-title-with-icon">
              <Heart size={18} className="icon-interests" /> Interests
            </h2>
            <div className="profile-tags-list">
              {profile.interests && profile.interests.length > 0 ? (
                profile.interests.map((interest, idx) => (
                  <span key={idx} className="profile-tag-item interest-tag-item">
                    {interest.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                  </span>
                ))
              ) : (
                <span className="empty-text">No interests added yet.</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
