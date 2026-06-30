import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash, FolderPlus, ArrowLeft } from "lucide-react";
import { API_BASE_URL } from "../config";
import "../styles/CreateProject.css";

const POPULAR_SKILLS = [
  "React",
  "Node.js",
  "Python",
  "MySQL",
  "MongoDB",
  "TypeScript",
  "JavaScript",
  "HTML",
  "CSS",
  "Tailwind CSS",
  "Git",
  "Figma",
  "UI/UX Design",
  "AI / ML",
  "Data Science",
  "PostgreSQL",
  "C++",
  "Java"
];

export default function CreateProject() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [teamSize, setTeamSize] = useState(4);
  const [duration, setDuration] = useState("2 Months");
  const [mode, setMode] = useState("Hybrid");
  const [skills, setSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleSkill = (skill) => {
    setSkills((prev) => {
      const copy = [...prev];
      const idx = copy.findIndex((s) => s.toLowerCase() === skill.toLowerCase());
      if (idx > -1) {
        copy.splice(idx, 1);
      } else {
        copy.push(skill);
      }
      return copy;
    });
  };

  const handleAddCustomSkill = (e) => {
    e.preventDefault();
    if (
      customSkill.trim() &&
      !skills.some((s) => s.toLowerCase() === customSkill.trim().toLowerCase())
    ) {
      setSkills((prev) => [...prev, customSkill.trim()]);
      setCustomSkill("");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !description.trim()) {
      setError("Please enter a project name and description.");
      return;
    }

    if (skills.length === 0) {
      setError("Please add at least one required skill.");
      return;
    }

    setIsSubmitting(true);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_BASE_URL}/api/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          skills,
          teamSize: parseInt(teamSize, 10),
          duration,
          mode,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to create project.");
      }

      setSuccess("Project created successfully!");
      setTimeout(() => {
        navigate("/browse");
      }, 1500);
    } catch (err) {
      setError(err.message || "An error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="create-project-page animate-fade-in">
      <div className="create-project-header">
        <button className="back-btn" onClick={() => navigate("/dashboard")}>
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
        <h1>Create New Project</h1>
        <p>Fill in the details to recruit teammates for your project idea.</p>
      </div>

      <div className="create-project-card">
        <form onSubmit={handleCreate} className="project-form">
          {error && <div className="form-alert alert-error">⚠️ {error}</div>}
          {success && <div className="form-alert alert-success">🎉 {success}</div>}

          {/* Project Title */}
          <div className="form-group">
            <label htmlFor="proj-name">Project Name</label>
            <input
              id="proj-name"
              type="text"
              placeholder="e.g. Smart Attendance System"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="proj-desc">Description</label>
            <textarea
              id="proj-desc"
              rows={5}
              placeholder="Describe your project, goals, and what you want to build..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          {/* Skills Required */}
          <div className="form-group">
            <label>Required Skills</label>
            <p className="form-help">Select key skills needed for this project team.</p>

            {/* Tag Selection grid */}
            <div className="skills-select-grid">
              {POPULAR_SKILLS.map((skill) => {
                const isSelected = skills.some(
                  (s) => s.toLowerCase() === skill.toLowerCase()
                );
                return (
                  <button
                    key={skill}
                    type="button"
                    className={`skill-select-chip ${
                      isSelected ? "skill-select-chip--active" : ""
                    }`}
                    onClick={() => toggleSkill(skill)}
                    disabled={isSubmitting}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>

            {/* Custom skill input */}
            <div className="custom-skill-input-row">
              <input
                type="text"
                placeholder="Add other custom skill..."
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleAddCustomSkill}
                disabled={isSubmitting}
              >
                <Plus size={16} /> Add
              </button>
            </div>

            {/* Selected Skills Summary */}
            {skills.length > 0 && (
              <div className="selected-skills-section">
                <span>Selected Required Skills:</span>
                <div className="selected-tags">
                  {skills.map((skill, index) => (
                    <span key={index} className="selected-tag">
                      {skill}
                      <button
                        type="button"
                        className="tag-remove-btn"
                        onClick={() => toggleSkill(skill)}
                        disabled={isSubmitting}
                      >
                        <Trash size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Form details row */}
          <div className="form-row-grid">
            <div className="form-group">
              <label htmlFor="team-size">Target Team Size</label>
              <select
                id="team-size"
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
                disabled={isSubmitting}
              >
                <option value="2">2 Members</option>
                <option value="3">3 Members</option>
                <option value="4">4 Members</option>
                <option value="5">5 Members</option>
                <option value="6">6+ Members</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="duration">Estimated Duration</label>
              <select
                id="duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                disabled={isSubmitting}
              >
                <option value="1 Month">1 Month</option>
                <option value="2 Months">2 Months</option>
                <option value="3 Months">3 Months</option>
                <option value="6 Months">6 Months</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="mode">Collaboration Mode</label>
              <select
                id="mode"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                disabled={isSubmitting}
              >
                <option value="Remote">Remote</option>
                <option value="In-person">In-person</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn--primary submit-project-btn"
            disabled={isSubmitting}
          >
            <FolderPlus size={18} />
            {isSubmitting ? "Creating..." : "Create Project"}
          </button>
        </form>
      </div>
    </div>
  );
}
