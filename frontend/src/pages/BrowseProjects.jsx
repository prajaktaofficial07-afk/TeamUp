import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, SlidersHorizontal, User, Clock, MapPin } from "lucide-react";
import { useSearch } from "../context/SearchContext";
import { API_BASE_URL } from "../config";
import "../styles/BrowseProjects.css";
import Skeleton from "../components/Skeleton";

const CATEGORIES = ["All", "Web Development", "Mobile Development", "AI/ML", "UI/UX Design", "Data Science"];

// Helper to filter projects by domains/skills
const matchesCategory = (proj, cat) => {
  if (cat === "All") return true;
  const matchStr = (proj.name + " " + proj.description + " " + proj.skills.join(" ")).toLowerCase();
  
  if (cat === "Web Development") return matchStr.includes("web") || matchStr.includes("react") || matchStr.includes("html") || matchStr.includes("node");
  if (cat === "Mobile Development") return matchStr.includes("mobile") || matchStr.includes("ios") || matchStr.includes("android") || matchStr.includes("flutter");
  if (cat === "AI/ML") return matchStr.includes("ai") || matchStr.includes("machine learning") || matchStr.includes("python") || matchStr.includes("tensor") || matchStr.includes("nlp");
  if (cat === "UI/UX Design") return matchStr.includes("ui") || matchStr.includes("ux") || matchStr.includes("design") || matchStr.includes("figma");
  if (cat === "Data Science") return matchStr.includes("data") || matchStr.includes("sql") || matchStr.includes("anal");
  return false;
};

export default function BrowseProjects() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const { searchQuery, setSearchQuery } = useSearch();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const loadProjectsData = async () => {
      try {
        setLoading(true);

        // 1. Fetch user skills
        const profileRes = await fetch(`${API_BASE_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        let skills = [];
        if (profileRes.ok) {
          const profile = await profileRes.json();
          skills = profile.skills || [];
        }

        // 2. Fetch projects
        const projectsRes = await fetch(`${API_BASE_URL}/api/projects`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (projectsRes.ok) {
          const data = await projectsRes.json();

          // Calculate match scores based on skills overlap
          const calculated = data.map((proj) => {
            if (!proj.skills || proj.skills.length === 0) {
              return { ...proj, matchScore: 100 };
            }
            const matchingSkills = proj.skills.filter((skill) =>
              skills.some((us) => us.toLowerCase() === skill.toLowerCase())
            );
            const score = Math.round((matchingSkills.length / proj.skills.length) * 100);
            return { ...proj, matchScore: score };
          });

          // Sort projects with highest match score first
          calculated.sort((a, b) => b.matchScore - a.matchScore);
          setProjects(calculated);
        }
      } catch (err) {
        console.error("Error loading projects:", err);
      } finally {
        setLoading(false);
      }
    };

    loadProjectsData();
  }, [navigate]);

  const filteredProjects = projects.filter((proj) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      proj.name.toLowerCase().includes(query) ||
      proj.description.toLowerCase().includes(query) ||
      proj.skills.some((s) => s.toLowerCase().includes(query));

    const matchesCat = matchesCategory(proj, selectedCategory);

    return matchesSearch && matchesCat;
  });

  if (loading) {
    return (
      <div className="browse-page animate-fade-in">
        <div className="browse-header-section">
          <Skeleton type="rect" width="220px" height="32px" />
          <Skeleton type="text" width="400px" />
        </div>

        {/* Filter Toolbar Skeleton */}
        <div className="filter-toolbar">
          <Skeleton type="rect" height="46px" className="search-bar-wrapper" />
          <Skeleton type="rect" width="100px" height="46px" />
        </div>

        {/* Categories tag row skeleton */}
        <div className="category-tags-row">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} type="rect" width="110px" height="38px" style={{ borderRadius: "20px" }} />
          ))}
        </div>

        {/* Project grid list skeleton */}
        <div className="projects-catalog-grid">
          {[1, 2].map((i) => (
            <div key={i} className="catalog-project-card" style={{ cursor: "default" }}>
              <div className="catalog-project-details">
                <Skeleton type="rect" width="280px" height="24px" />
                <Skeleton type="text" />
                <Skeleton type="text" width="90%" />
                <div style={{ display: "flex", gap: "8px" }}>
                  <Skeleton type="rect" width="60px" height="22px" />
                  <Skeleton type="rect" width="80px" height="22px" />
                </div>
              </div>
              <div className="catalog-project-status" style={{ borderLeft: "1px solid #f1f5f9", paddingLeft: "32px" }}>
                <Skeleton type="circle" width="76px" height="76px" />
                <Skeleton type="rect" width="120px" height="10px" />
                <Skeleton type="rect" width="100%" height="38px" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="browse-page animate-fade-in">
      <div className="browse-header-section">
        <h1>Browse Projects</h1>
        <p>Explore exciting project ideas and join teams that match your skills.</p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="filter-toolbar">
        <div className="search-bar-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search projects by name, description, or skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <button className="btn btn--secondary filter-options-btn">
          <SlidersHorizontal size={16} /> Filters
        </button>
      </div>

      {/* Category filters */}
      <div className="category-tags-row">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`category-tag-btn ${selectedCategory === cat ? "category-tag-btn--active" : ""}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Projects Feed */}
      <div className="projects-catalog-grid">
        {filteredProjects.length > 0 ? (
          filteredProjects.map((proj) => (
            <div key={proj.id} className="catalog-project-card" onClick={() => navigate(`/projects/${proj.id}`)}>
              {/* Card Info Left */}
              <div className="catalog-project-details">
                <div className="catalog-project-title-row">
                  <h2>{proj.name}</h2>
                </div>

                <p className="catalog-project-desc">
                  {proj.description.length > 180 ? proj.description.slice(0, 180) + "..." : proj.description}
                </p>

                <div className="catalog-project-tags">
                  {proj.skills.map((skill, idx) => (
                    <span key={idx} className="skill-tag">
                      {skill.charAt(0).toUpperCase() + skill.slice(1).replace("-", " ")}
                    </span>
                  ))}
                </div>

                <div className="catalog-project-meta">
                  <div className="meta-item">
                    <User size={15} />
                    <span>Owner: {proj.ownerName}</span>
                  </div>
                  <div className="meta-item">
                    <Clock size={15} />
                    <span>Duration: {proj.duration}</span>
                  </div>
                  <div className="meta-item">
                    <MapPin size={15} />
                    <span>Mode: {proj.mode}</span>
                  </div>
                </div>
              </div>

              {/* Status & Match Indicator Right */}
              <div className="catalog-project-status">
                <div className="radial-match-score">
                  <svg viewBox="0 0 36 36" className={`circular-chart ${proj.matchScore >= 80 ? 'chart-emerald' : proj.matchScore >= 50 ? 'chart-indigo' : 'chart-slate'}`}>
                    <path
                      className="circle-bg"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="circle"
                      strokeDasharray={`${proj.matchScore}, 100`}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <text x="18" y="20.35" className="percentage">
                      {proj.matchScore}%
                    </text>
                  </svg>
                  <span className="match-label">Match Score</span>
                </div>

                <div className="team-size-indicator">
                  <span className="team-label">Team Size</span>
                  <div className="team-progress-bar">
                    <div
                      className="team-progress-fill"
                      style={{ width: `${(proj.memberCount / proj.teamSize) * 100}%` }}
                    ></div>
                  </div>
                  <span className="team-ratio">
                    {proj.memberCount} / {proj.teamSize} joined
                  </span>
                </div>

                <button className="btn btn--primary view-details-btn">View Details</button>
              </div>
            </div>
          ))
        ) : (
          <div className="catalog-empty-state">
            <h3>No Projects Found</h3>
            <p>No project ideas match your search criteria. Try modifying your keywords or create a new project team!</p>
            <button className="btn btn--primary" onClick={() => navigate("/create-project")}>
              Create Project
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
