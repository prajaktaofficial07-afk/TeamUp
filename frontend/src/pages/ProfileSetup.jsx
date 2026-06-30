import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BasicInfo from "../components/profile/BasicInfo";
import Skills from "../components/profile/Skills";
import Interests from "../components/profile/Interests";
import AboutYou from "../components/profile/AboutYou";
import { CheckCircle, MapPin, GraduationCap, Calendar, Clock, Award, Link as LinkIcon, User, RefreshCw } from "lucide-react";
import { saveProfile } from "../services/profileService";

// Pre-defined matching icon library for Interests in Dashboard
import {
  Globe,
  Smartphone,
  Bot,
  BarChart3,
  Shield,
  Cloud,
  Palette,
  Code2,
  Rocket,
  Trophy,
  Gamepad2,
  Megaphone,
} from "lucide-react";

const INTEREST_ICONS = {
  "web-dev": <Globe size={16} />,
  "mobile-dev": <Smartphone size={16} />,
  "ai": <Bot size={16} />,
  "data-science": <BarChart3 size={16} />,
  "cybersecurity": <Shield size={16} />,
  "cloud-computing": <Cloud size={16} />,
  "uiux-design": <Palette size={16} />,
  "open-source": <Code2 size={16} />,
  "startups": <Rocket size={16} />,
  "hackathons": <Trophy size={16} />,
  "game-dev": <Gamepad2 size={16} />,
  "other": <Megaphone size={16} />,
};

function ProfileSetup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [completed, setCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    }
  }, [navigate]);

  const [formData, setFormData] = useState({
    fullName: "",
    college: "",
    branch: "",
    year: "",
    location: "",
    profilePhoto: null,
    skills: [],
    interests: [],
    bio: "",
    goal: "find-team",
    experience: "Intermediate",
    availability: "5 - 10 hours",
    portfolio: [],
  });

  const nextStep = () => {
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (finalData) => {
    setIsSubmitting(true);
    setSubmitError("");
    try {
      await saveProfile(finalData);
      setCompleted(true);
    } catch (err) {
      setSubmitError(err.message || "Failed to save profile.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      fullName: "",
      college: "",
      branch: "",
      year: "",
      location: "",
      profilePhoto: null,
      skills: [],
      interests: [],
      bio: "",
      goal: "find-team",
      experience: "Intermediate",
      availability: "5 - 10 hours",
      portfolio: [],
    });
    setStep(1);
    setCompleted(false);
  };

  if (completed) {
    const goalLabels = {
      "find-team": "Find a Team",
      "find-projects": "Find Projects",
      "build-project": "Build My Project",
    };

    return (
      <div className="basic-page" style={{ background: "#f8fafc", minHeight: "100vh", padding: "40px 20px" }}>
        <header className="basic-header" style={{ maxWidth: "800px", margin: "0 auto 30px auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="logo">
            <span className="logo-icon">👥</span>
            <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#0f172a" }}>
              Team<span style={{ color: "#b262de" }}>Up</span>
            </h2>
          </div>
          <button
            onClick={handleReset}
            style={{ display: "flex", alignItems: "center", gap: "8px", background: "white", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "8px 16px", cursor: "pointer", fontWeight: "500", fontSize: "14px", color: "#64748b" }}
          >
            <RefreshCw size={14} /> Reset Setup
          </button>
        </header>

        <main style={{ maxWidth: "800px", margin: "0 auto", background: "white", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "40px", boxShadow: "0 10px 30px rgba(0,0,0,0.04)" }}>
          {/* Header Success Section */}
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <div style={{ color: "#10b981", display: "inline-flex", justifyContent: "center", alignItems: "center", marginBottom: "16px" }}>
              <CheckCircle size={60} fill="#ecfdf5" />
            </div>
            <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#0f172a", marginBottom: "8px" }}>
              Profile Setup Complete!
            </h1>
            <p style={{ color: "#64748b", fontSize: "16px" }}>
              Welcome aboard, {formData.fullName}. Your profile has been created successfully.
            </p>
          </div>

          <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "30px 0" }} />

          {/* Profile Card Summary Layout */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "30px" }}>
            
            {/* Left Box: Avatar & Badges */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "20px" }}>
              <div style={{ width: "120px", height: "120px", borderRadius: "50%", overflow: "hidden", background: "#f1f5f9", border: "4px solid #f5f3ff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px rgba(0,0,0,0.05)" }}>
                {formData.profilePhoto ? (
                  <img src={formData.profilePhoto} alt={formData.fullName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <span style={{ fontSize: "40px" }}>👤</span>
                )}
              </div>

              <div>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0f172a", marginBottom: "4px" }}>{formData.fullName}</h3>
                <span style={{ background: "#e0e7ff", color: "#4f46e5", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600", display: "inline-block" }}>
                  🎯 {goalLabels[formData.goal]}
                </span>
              </div>

              <div style={{ width: "100%", textAlign: "left", display: "flex", flexDirection: "column", gap: "12px", background: "#f8fafc", padding: "16px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#475569" }}>
                  <GraduationCap size={16} />
                  <span>{formData.college}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#475569" }}>
                  <Calendar size={16} />
                  <span>{formData.branch} • {formData.year}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#475569" }}>
                  <MapPin size={16} />
                  <span>{formData.location}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#475569" }}>
                  <Award size={16} />
                  <span>{formData.experience} Level</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#475569" }}>
                  <Clock size={16} />
                  <span>{formData.availability} / week</span>
                </div>
              </div>
            </div>

            {/* Right Box: Bio, Skills & Interests details */}
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              
              {/* Bio */}
              <div>
                <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px" }}>Bio</h4>
                <p style={{ fontSize: "15px", color: "#334155", lineHeight: "1.6", background: "#faf5ff", borderLeft: "4px solid #b262de", padding: "12px 16px", borderRadius: "0 8px 8px 0", margin: 0 }}>
                  {formData.bio || "No biography provided."}
                </p>
              </div>

              {/* Skills */}
              <div>
                <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "10px" }}>Skills</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {formData.skills && formData.skills.length > 0 ? (
                    formData.skills.map((skillId) => (
                      <span
                        key={skillId}
                        style={{ background: "#f1f5f9", color: "#334155", padding: "6px 12px", borderRadius: "8px", fontSize: "13px", fontWeight: "500", border: "1px solid #e2e8f0" }}
                      >
                        {skillId.charAt(0).toUpperCase() + skillId.slice(1).replace("-", " ")}
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: "13px", color: "#94a3b8" }}>No skills selected.</span>
                  )}
                </div>
              </div>

              {/* Interests */}
              <div>
                <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "10px" }}>Interests</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {formData.interests && formData.interests.length > 0 ? (
                    formData.interests.map((interestId) => (
                      <span
                        key={interestId}
                        style={{ display: "flex", alignItems: "center", gap: "6px", background: "#f5f3ff", color: "#7c3aed", padding: "6px 12px", borderRadius: "8px", fontSize: "13px", fontWeight: "500", border: "1px solid #ddd6fe" }}
                      >
                        {INTEREST_ICONS[interestId] || "🎯"}
                        {interestId.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: "13px", color: "#94a3b8" }}>No interests selected.</span>
                  )}
                </div>
              </div>

              {/* Links */}
              {formData.portfolio && formData.portfolio.length > 0 && (
                <div>
                  <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "10px" }}>Portfolio / Social Links</h4>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {formData.portfolio.map((link, idx) => (
                      <a
                        key={idx}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: "flex", alignItems: "center", gap: "8px", color: "#4f46e5", fontSize: "14px", textDecoration: "none", width: "fit-content" }}
                        onMouseOver={(e) => e.currentTarget.style.textDecoration = "underline"}
                        onMouseOut={(e) => e.currentTarget.style.textDecoration = "none"}
                      >
                        <LinkIcon size={14} />
                        <span>{link}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>

          <div style={{ marginTop: "40px", display: "flex", justifyContent: "center" }}>
            <button
              onClick={() => navigate("/dashboard")}
              style={{ background: "#4f46e5", color: "white", padding: "14px 28px", border: "none", borderRadius: "10px", fontWeight: "600", fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", boxShadow: "0 4px 12px rgba(79, 70, 229, 0.2)" }}
            >
              Start Finding Teammates 🚀
            </button>
          </div>

        </main>
      </div>
    );
  }

  return (
    <div>
      {step === 1 && (
        <BasicInfo
          formData={formData}
          setFormData={setFormData}
          nextStep={nextStep}
        />
      )}

      {step === 2 && (
        <Skills
          formData={formData}
          setFormData={setFormData}
          nextStep={nextStep}
          prevStep={prevStep}
        />
      )}

      {step === 3 && (
        <Interests
          formData={formData}
          setFormData={setFormData}
          nextStep={nextStep}
          prevStep={prevStep}
        />
      )}

      {step === 4 && (
        <AboutYou
          formData={formData}
          setFormData={setFormData}
          prevStep={prevStep}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />
      )}
    </div>
  );
}

export default ProfileSetup;