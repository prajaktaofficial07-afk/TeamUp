import { useState } from "react";
import Stepper from "./Stepper";
import "../../styles/AboutYou.css";
import {
  ArrowLeft,
  Check,
  Users,
  Briefcase,
  Rocket,
  Plus,
  Trash2,
  Shield,
  Link,
  Clock,
  Award,
  User,
  Target,
} from "lucide-react";

const GOAL_OPTIONS = [
  {
    id: "find-team",
    title: "Find a Team",
    desc: "Join projects and work with others",
    icon: <Users size={20} />,
  },
  {
    id: "find-projects",
    title: "Find Projects",
    desc: "Find exciting projects to contribute to",
    icon: <Briefcase size={20} />,
  },
  {
    id: "build-project",
    title: "Build My Project",
    desc: "Create my own project and build a team",
    icon: <Rocket size={20} />,
  },
];

const TIPS = [
  {
    icon: <User size={18} />,
    color: "green",
    text: "A good bio helps others understand who you are and what you're passionate about.",
  },
  {
    icon: <Target size={18} />,
    color: "blue",
    text: "Be clear about what you're looking for to get better matches.",
  },
  {
    icon: <Link size={18} />,
    color: "yellow",
    text: "Adding your portfolio or social links increases your credibility.",
  },
];

function AboutYou({ formData, setFormData, prevStep, onSubmit, isSubmitting = false, submitError = "" }) {
  const [bio, setBio] = useState(formData.bio || "");
  const [selectedGoal, setSelectedGoal] = useState(formData.goal || "find-team");
  const [experience, setExperience] = useState(formData.experience || "Intermediate");
  const [availability, setAvailability] = useState(formData.availability || "5 - 10 hours");
  const [portfolioLinks, setPortfolioLinks] = useState(
    formData.portfolio && formData.portfolio.length > 0
      ? formData.portfolio
      : ["https://github.com/yourusername"]
  );

  const handleBioChange = (e) => {
    if (e.target.value.length <= 500) {
      setBio(e.target.value);
    }
  };

  const handleGoalSelect = (id) => {
    setSelectedGoal(id);
  };

  const handleLinkChange = (index, value) => {
    setPortfolioLinks((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const addLinkInput = () => {
    setPortfolioLinks((prev) => [...prev, ""]);
  };

  const removeLinkInput = (index) => {
    setPortfolioLinks((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleComplete = () => {
    const finalData = {
      ...formData,
      bio,
      goal: selectedGoal,
      experience,
      availability,
      portfolio: portfolioLinks.filter((l) => l.trim() !== ""),
    };
    setFormData(finalData);
    onSubmit(finalData);
  };

  const handleBack = () => {
    setFormData((prev) => ({
      ...prev,
      bio,
      goal: selectedGoal,
      experience,
      availability,
      portfolio: portfolioLinks.filter((l) => l.trim() !== ""),
    }));
    prevStep();
  };

  return (
    <div className="about-page">
      <header className="topbar">
        <div className="brand">
          <span className="brand__icon">
            <Users size={20} />
          </span>
          <span className="brand__name">
            Team<span className="brand__accent">Up</span>
          </span>
        </div>
        <span className="topbar__step">Step 4 of 4</span>
      </header>

      <main className="panel">
        <div className="panel__intro">
          <h1>Complete your profile</h1>
          <p>Help others know you better. It only takes a few steps.</p>
        </div>

        <Stepper currentStep={4} />

        <div className="content-grid">
          <section className="about-card" aria-labelledby="about-heading">
            <div className="about-card__header">
              <span className="about-card__icon">
                <User size={22} />
              </span>
              <div>
                <h2 id="about-heading">About You</h2>
                <p>Tell us more about yourself and what you're looking for.</p>
              </div>
            </div>

            <div className="about-form">
              {/* Short Bio */}
              <div>
                <h3 className="form-section-title">Short Bio</h3>
                <p className="form-section-subtitle">Write a short introduction about yourself.</p>
                <div className="bio-wrapper">
                  <textarea
                    className="bio-textarea"
                    placeholder="Hi! I'm a passionate developer who loves building web applications..."
                    value={bio}
                    onChange={handleBioChange}
                  />
                  <span className="bio-counter">{bio.length}/500</span>
                </div>
              </div>

              {/* What are you looking for? */}
              <div>
                <h3 className="form-section-title">What are you looking for?</h3>
                <p className="form-section-subtitle">Select what you want to achieve on TeamUp.</p>
                <div className="goal-grid">
                  {GOAL_OPTIONS.map((opt) => {
                    const isSelected = selectedGoal === opt.id;
                    return (
                      <div
                        key={opt.id}
                        className={`goal-card ${isSelected ? "goal-card--selected" : ""}`}
                        onClick={() => handleGoalSelect(opt.id)}
                      >
                        <span className="goal-card__icon-box">{opt.icon}</span>
                        <h4>{opt.title}</h4>
                        <p>{opt.desc}</p>
                        <span className="goal-card__check">
                          {isSelected && <Check size={10} strokeWidth={4} />}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Experience and Availability Row */}
              <div className="dropdown-row">
                <div className="input-group">
                  <label className="form-section-title">Experience Level</label>
                  <p className="form-section-subtitle">Select your current experience level.</p>
                  <div className="input-box">
                    <Award size={18} />
                    <select
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      style={{ border: "none", outline: "none", width: "100%", background: "transparent" }}
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label className="form-section-title">Availability</label>
                  <p className="form-section-subtitle">How much time can you dedicate per week?</p>
                  <div className="input-box">
                    <Clock size={18} />
                    <select
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      style={{ border: "none", outline: "none", width: "100%", background: "transparent" }}
                    >
                      <option value="Less than 5 hours">Less than 5 hours</option>
                      <option value="5 - 10 hours">5 - 10 hours</option>
                      <option value="10 - 20 hours">10 - 20 hours</option>
                      <option value="20+ hours">20+ hours</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Portfolio / Social Links */}
              <div>
                <h3 className="form-section-title">Portfolio / Social Links (Optional)</h3>
                <p className="form-section-subtitle">Add your portfolio or social profiles (GitHub, LinkedIn, etc.)</p>
                {portfolioLinks.map((link, index) => (
                  <div key={index} className="portfolio-input-row">
                    <div className="portfolio-input-box">
                      <Link size={18} />
                      <input
                        type="url"
                        placeholder="https://github.com/yourusername"
                        value={link}
                        onChange={(e) => handleLinkChange(index, e.target.value)}
                      />
                    </div>
                    {portfolioLinks.length > 1 && (
                      <button
                        type="button"
                        className="remove-link-btn"
                        onClick={() => removeLinkInput(index)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" className="add-link-btn" onClick={addLinkInput}>
                  <Plus size={14} /> Add another
                </button>
              </div>
            </div>

            {submitError && (
              <div className="error-alert" style={{ display: "flex", alignItems: "center", gap: "8px", background: "#fee2e2", color: "#ef4444", padding: "12px 16px", borderRadius: "8px", marginTop: "20px", fontSize: "14px", fontWeight: "500" }}>
                <span>⚠️ {submitError}</span>
              </div>
            )}

            <div className="form-actions" style={{ borderTop: "1px solid #f1f5f9", paddingTop: "25px", marginTop: "10px" }}>
              <button type="button" className="btn btn--secondary" onClick={handleBack} disabled={isSubmitting}>
                <ArrowLeft size={16} />
                Back
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleComplete}
                disabled={isSubmitting}
                style={{ background: "#4f46e5", borderColor: "#4f46e5", opacity: isSubmitting ? 0.7 : 1, cursor: isSubmitting ? "not-allowed" : "pointer" }}
              >
                {isSubmitting ? "Saving Profile..." : "Complete Profile 🎉"}
              </button>
            </div>
          </section>

          <aside className="sidebar" aria-label="Tips for a great profile">
            {/* SVG Waving student illustration */}
            <div className="illustration" style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: "20px" }}>
              <svg viewBox="0 0 240 220" className="illustration__art" aria-hidden="true" style={{ maxHeight: "200px" }}>
                <ellipse cx="120" cy="190" rx="90" ry="10" fill="#E2E8F0" opacity="0.6" />
                
                {/* Chat Bubble */}
                <rect x="25" y="30" width="80" height="40" rx="6" fill="#F1F5F9" />
                <polygon points="40,70 50,70 45,80" fill="#F1F5F9" />
                <rect x="35" y="40" width="60" height="4" rx="2" fill="#CBD5E1" />
                <rect x="35" y="50" width="40" height="4" rx="2" fill="#CBD5E1" />

                {/* Torso waving */}
                <path d="M90 178c0-30 20-48 50-48s50 18 50 48H90Z" fill="#6366F1" />
                <circle cx="140" cy="104" r="18" fill="#FBCFA0" />
                <path d="M124 100c-1-15 10-25 16-25s17 10 16 25c-5-5-10-8-16-8s-12 3-16 8Z" fill="#1F2937" />
                
                {/* Waving hand */}
                <path d="M190 148 L200 115 C202 110, 208 110, 210 115 L212 125 Z" fill="#FBCFA0" />
                <path d="M175 148 L190 142 L200 115 Z" fill="#6366F1" />

                {/* Desk & Laptop */}
                <rect x="40" y="178" width="160" height="6" rx="2" fill="#CBD5E1" />
                <rect x="110" y="145" width="50" height="30" rx="3" fill="#312E81" />
                <rect x="113" y="148" width="44" height="22" rx="2" fill="#818CF8" />
                <path d="M105 174h60l4 4H101l4-4Z" fill="#4338CA" />
              </svg>
            </div>

            <h3 className="sidebar__heading" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span>✨ Tips for a great profile</span>
            </h3>
            <ul className="benefits">
              {TIPS.map((tip, i) => (
                <li key={i} className="benefits__item" style={{ alignItems: "flex-start", gap: "12px", marginBottom: "16px" }}>
                  <span className={`benefits__icon benefits__icon--${tip.color}`} style={{ flexShrink: 0, marginTop: "2px" }}>{tip.icon}</span>
                  <p style={{ margin: 0, fontSize: "13px", color: "#475569", lineHeight: "1.4" }}>{tip.text}</p>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </main>

      <footer className="footer-note">
        <Shield size={16} />
        <span>Your information is safe and secure with us.</span>
      </footer>
    </div>
  );
}

export default AboutYou;