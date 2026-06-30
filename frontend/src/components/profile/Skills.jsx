import React, { useMemo, useState } from "react";
import Stepper from "./Stepper";
import {
  Users,
  Search,
  Check,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Star,
  Code2,
  Lightbulb,
  BarChart3,
  Palette,
  Brain,
  GitBranch,
  Wind,
  Database,
  Atom,
  Leaf,
}from "lucide-react";

import "../../styles/Skills.css";

const Github = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);



// ---- Skill catalogue -------------------------------------------------------
// Each skill carries its own little badge style so the grid reads like a
// real "tech logo wall" without depending on external icon packs per brand.
const SKILLS = [
  { id: "react", name: "React", icon: <Atom size={16} />, bg: "#E0F2FE", fg: "#0284C7" },
  { id: "javascript", name: "JavaScript", icon: "JS", bg: "#FEF08A", fg: "#1A1A1A", bold: true },
  { id: "nodejs", name: "Node.js", icon: "N", bg: "#DCFCE7", fg: "#15803D", bold: true },
  { id: "typescript", name: "TypeScript", icon: "TS", bg: "#2563EB", fg: "#FFFFFF", bold: true },

  { id: "python", name: "Python", icon: "Py", bg: "#DBEAFE", fg: "#1D4ED8", bold: true },
  { id: "java", name: "Java", icon: "Jv", bg: "#FEE2E2", fg: "#B91C1C", bold: true },
  { id: "cpp", name: "C++", icon: "C++", bg: "#DBEAFE", fg: "#1D4ED8", bold: true },
  { id: "csharp", name: "C#", icon: "C#", bg: "#EDE9FE", fg: "#7C3AED", bold: true },

  { id: "nextjs", name: "Next.js", icon: "N", bg: "#171717", fg: "#FFFFFF", bold: true },
  { id: "expressjs", name: "Express.js", icon: "eX", bg: "#F4F4F5", fg: "#27272A", bold: true },
  { id: "mongodb", name: "MongoDB", icon: <Leaf size={16} />, bg: "#DCFCE7", fg: "#16A34A" },
  { id: "mysql", name: "MySQL", icon: <Database size={16} />, bg: "#DBEAFE", fg: "#1D4ED8" },

  { id: "postgresql", name: "PostgreSQL", icon: "Pg", bg: "#E0E7FF", fg: "#33608F", bold: true },
  { id: "html", name: "HTML", icon: "5", bg: "#FFE4D5", fg: "#E34F26", bold: true },
  { id: "css", name: "CSS", icon: "3", bg: "#DBEAFE", fg: "#1572B6", bold: true },
  { id: "sass", name: "Sass", icon: "Sa", bg: "#FCE7F3", fg: "#CC6699", bold: true },

  { id: "tailwind", name: "Tailwind CSS", icon: <Wind size={16} />, bg: "#CFFAFE", fg: "#0891B2" },
  { id: "git", name: "Git", icon: <GitBranch size={16} />, bg: "#FFE4D5", fg: "#F05033" },
  { id: "github", name: "GitHub", icon: <Github size={16} />, bg: "#F4F4F5", fg: "#18181B" },
  { id: "firebase", name: "Firebase", icon: "Fb", bg: "#FFEDD5", fg: "#F59E0B", bold: true },

  { id: "uiux", name: "UI/UX Design", icon: <Palette size={16} />, bg: "#F4F4F5", fg: "#A259FF" },
  { id: "aiml", name: "AI / ML", icon: <Brain size={16} />, bg: "#EDE9FE", fg: "#7C3AED" },
  { id: "datascience", name: "Data Science", icon: <BarChart3 size={16} />, bg: "#DBEAFE", fg: "#2563EB" },
  { id: "cybersecurity", name: "Cybersecurity", icon: <ShieldCheck size={16} />, bg: "#DCFCE7", fg: "#059669" },
];

const DEFAULT_SELECTED = [
  "react",
  "javascript",
  "nodejs",
  "python",
  "mysql",
  "html",
  "css",
  "git",
];

const STEPS = [
  { id: 1, label: "Basic Information", status: "done" },
  { id: 2, label: "Skills", status: "current" },
  { id: 3, label: "Interests", status: "upcoming" },
  { id: 4, label: "About You", status: "upcoming" },
];

const BENEFITS = [
  {
    icon: <Users size={18} />,
    tone: "blue",
    text: "Get matched with the right projects and teammates",
  },
  {
    icon: <TrendingUp size={18} />,
    tone: "green",
    text: "Increase your visibility and opportunities",
  },
  {
    icon: <Star size={18}/>,
    tone: "yellow",
    text: "Build credibility in the community",
  },
];

// ----------Sidebar illustration ---------------------------------------------------
function SkillsIllustration() {
  return (
    <div className="illustration">
      <span className="float-badge float-badge--code" aria-hidden="true">
        <Code2 size={18} />
      </span>
      <span className="float-badge float-badge--chart" aria-hidden="true">
        <BarChart3 size={18} />
      </span>
      <span className="float-badge float-badge--bulb" aria-hidden="true">
        <Lightbulb size={18} />
      </span>

      <svg viewBox="0 0 240 220" className="illustration__art" aria-hidden="true">
        <ellipse cx="120" cy="205" rx="92" ry="10" fill="#C7D2FE" opacity="0.5" />

        {/*plant*/}
        <rect x="14" y="170" width="26" height="22" rx="4" fill="#E5E7EB" />
        <path
          d="M27 172c-4-10-2-20 6-26 2 9-1 18-6 26Z"
          fill="#34D399"
        />
        <path
          d="M27 172c4-8 12-13 20-13-2 8-9 13-20 13Z"
          fill="#10B981"
        />

        {/*desk*/}
        <rect x="48" y="178" width="170" height="8" rx="3" fill="#C7D2FE" />

        {/*laptop*/}
        <rect x="92" y="120" width="86" height="56" rx="6" fill="#312E81"/>
        <rect x="98" y="126" width="74" height="42" rx="3" fill="#818CF8" />
        <path d="M86 176h98l8 8H78l8-8Z" fill="#4338CA" />

        {/* torso / hoodie */}
        <path
          d="M70 178c0-32 22-52 50-52s50 20 50 52H70Z"
          fill="#6366F1"
        />
        <rect x="105" y="128" width="30" height="14" rx="7" fill="#4F46E5" />

        {/* head */}
        <circle cx="120" cy="100" r="22" fill="#FBCFA0" />
        <path
          d="M98 96c-1-18 11-30 22-30s23 12 22 30c-6-6-13-9-22-9s-16 3-22 9Z"
          fill="#1F2937"
        />

        {/* mug */}
        <rect x="200" y="166" width="16" height="14" rx="2" fill="#A5B4FC" />
        <path d="M216 169h4a4 4 0 0 1 0 8h-4v-8Z" fill="#A5B4FC" />
      </svg>
    </div>
  );
}

// ---- Main component ----------------------------------------------------------
export default function Skills({ formData, setFormData, nextStep, prevStep }) {
  const [query, setQuery] = useState("");
  const [localSkills, setLocalSkills] = useState(SKILLS);
  const [selected, setSelected] = useState(
    new Set(formData.skills && formData.skills.length > 0 ? formData.skills : DEFAULT_SELECTED)
  );

  const filteredSkills = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return localSkills;
    return localSkills.filter((s) => s.name.toLowerCase().includes(q));
  }, [query, localSkills]);

  function toggleSkill(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const handleCustomSkill = () => {
    const newSkillName = prompt("Enter your custom skill name:");
    if (newSkillName && newSkillName.trim()) {
      const id = newSkillName.trim().toLowerCase().replace(/\s+/g, "-");
      // Check if skill already exists
      if (localSkills.some((s) => s.id === id)) {
        toggleSkill(id);
        return;
      }
      
      const newSkillObj = {
        id,
        name: newSkillName.trim(),
        icon: "★",
        bg: "#F5F3FF",
        fg: "#7C3AED",
        bold: true,
      };

      setLocalSkills((prev) => [...prev, newSkillObj]);
      setSelected((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    }
  };

  const handleNext = () => {
    setFormData((prev) => ({
      ...prev,
      skills: Array.from(selected),
    }));
    nextStep();
  };

  const handleBack = () => {
    setFormData((prev) => ({
      ...prev,
      skills: Array.from(selected),
    }));
    prevStep();
  };

  return (
    <div className="skills-page">
      <header className="topbar">
        <div className="brand">
          <span className="brand__icon">
            <Users size={20} />
          </span>
          <span className="brand__name">
            Team<span className="brand__accent">Up</span>
          </span>
        </div>
        <span className="topbar__step">Step 2 of 4</span>
      </header>

      <main className="panel">
        <div className="panel__intro">
          <h1>Complete your profile</h1>
          <p>Help others know you better. It only takes a few steps.</p>
        </div>

        <Stepper currentStep={2} />

        <div className="content-grid">
          <section className="skills-card" aria-labelledby="skills-heading">
            <div className="skills-card__header">
              <span className="skills-card__icon">
                <Code2 size={22} />
              </span>
              <div>
                <h2 id="skills-heading">Your Skills</h2>
                <p>Select the skills you have. You can choose multiple.</p>
              </div>
            </div>

            <label className="search-box">
              <Search size={18} className="search-box__icon" />
              <input
                type="text"
                placeholder="Search skills..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search skills"
              />
            </label>

            <h3 className="section-label">Popular Skills</h3>

            <div className="skills-grid">
              {filteredSkills.map((skill) => {
                const isSelected = selected.has(skill.id);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    className={`skill-chip ${isSelected ? "skill-chip--selected" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => toggleSkill(skill.id)}
                  >
                    <span
                      className={`skill-chip__icon ${skill.bold ? "skill-chip__icon--text" : ""}`}
                      style={{ background: skill.bg, color: skill.fg }}
                    >
                      {skill.icon}
                    </span>
                    <span className="skill-chip__name">{skill.name}</span>
                    {isSelected && (
                      <span className="skill-chip__check">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}

              {filteredSkills.length === 0 && (
                <p className="skills-grid__empty">No skills match "{query}".</p>
              )}
            </div>

            <p className="custom-skill">
              Can&rsquo;t find your skill?{" "}
              <button type="button" className="link-btn" onClick={handleCustomSkill}>
                Add custom skill
              </button>
            </p>

            <div className="form-actions">
              <button type="button" className="btn btn--secondary" onClick={handleBack}>
                <ArrowLeft size={16} />
                Back
              </button>
              <button type="button" className="btn btn--primary" onClick={handleNext}>
                Next
                <ArrowRight size={16} />
              </button>
            </div>
          </section>

          <aside className="sidebar" aria-label="Why add your skills">
            <SkillsIllustration />

            <h3 className="sidebar__heading">Why add your skills?</h3>
            <ul className="benefits">
              {BENEFITS.map((b, i) => (
                <li key={i} className="benefits__item">
                  <span className={`benefits__icon benefits__icon--${b.tone}`}>{b.icon}</span>
                  <p>{b.text}</p>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>

      <footer className="footer-note">
        <ShieldCheck size={16} />
        <span>Your information is safe and secure with us.</span>
      </footer>
    </div>
  );
}