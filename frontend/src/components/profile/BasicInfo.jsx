import { useState } from "react";
import Stepper from "./Stepper";
import "../../styles/BasicInfo.css";
import {
  User,
  GraduationCap,
  MapPin,
  Calendar,
  Camera,
  Plus,
  AlertCircle,
} from "lucide-react";

function BasicInfo({ formData, setFormData, nextStep }) {
  const [error, setError] = useState("");

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File size exceeds 2MB limit!");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          profilePhoto: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNext = () => {
    if (
      !formData.fullName?.trim() ||
      !formData.college?.trim() ||
      !formData.branch?.trim() ||
      !formData.year ||
      !formData.location?.trim()
    ) {
      setError("Please fill out all basic information fields.");
      return;
    }
    setError("");
    nextStep();
  };

  return (
    <div className="basic-page">
      {/* Top Header */}
      <header className="basic-header">
        <div className="logo">
          <span className="logo-icon">👥</span>
          <h2>
            Team<span style={{ color: "#b262de" }}>Up</span>
          </h2>
        </div>
        <span className="step-text">Step 1 of 4</span>
      </header>

      {/* Title */}
      <section className="page-title">
        <h1>Complete your profile</h1>
        <p>Help others know you better. It only takes a few steps.</p>
      </section>

      {/* Stepper */}
      <Stepper currentStep={1} />

      {/* Main Card */}
      <div className="profile-card">
        {/* LEFT */}
        <div className="left-section">
          <div className="section-title">
            <div className="icon-box">
              <User size={28} />
            </div>
            <div>
              <h2>Basic Information</h2>
              <p>Tell us about yourself</p>
            </div>
          </div>

          {/* Validation Error Alert */}
          {error && (
            <div className="error-alert" style={{ display: "flex", alignItems: "center", gap: "8px", background: "#fee2e2", color: "#ef4444", padding: "12px 16px", borderRadius: "8px", marginBottom: "20px", fontSize: "14px", fontWeight: "500" }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Photo */}
          <div className="photo-upload">
            <div className="photo-circle" style={{ position: "relative", overflow: formData.profilePhoto ? "hidden" : "visible" }}>
              {formData.profilePhoto ? (
                <img
                  src={formData.profilePhoto}
                  alt="Profile Preview"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <Camera size={35} />
              )}

              <label htmlFor="photo-file" className="photo-plus-btn" style={{ position: "absolute", bottom: "-4px", right: "-4px", cursor: "pointer", background: "#2563eb", color: "white", borderRadius: "50%", width: "24px", height: "24px", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid white" }}>
                <Plus size={14} />
                <input
                  id="photo-file"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  style={{ display: "none" }}
                />
              </label>
            </div>
            <span>Add a profile photo</span>
            <small>JPG, PNG or WEBP. Max 2MB.</small>
          </div>

          {/* FORM */}
          <div className="form-grid">
            <div className="input-group">
              <label>Full Name</label>
              <div className="input-box">
                <User size={18} />
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.fullName || ""}
                  onChange={(e) => handleInputChange("fullName", e.target.value)}
                />
              </div>
            </div>

            <div className="input-group">
              <label>College / University</label>
              <div className="input-box">
                <GraduationCap size={18} />
                <input
                  type="text"
                  placeholder="Enter your college name"
                  value={formData.college || ""}
                  onChange={(e) => handleInputChange("college", e.target.value)}
                />
              </div>
            </div>

            <div className="input-group">
              <label>Branch / Major</label>
              <div className="input-box">
                <GraduationCap size={18} />
                <input
                  type="text"
                  placeholder="Enter your branch or major"
                  value={formData.branch || ""}
                  onChange={(e) => handleInputChange("branch", e.target.value)}
                />
              </div>
            </div>

            <div className="input-group">
              <label>Year</label>
              <div className="input-box">
                <Calendar size={18} />
                <select
                  value={formData.year || ""}
                  onChange={(e) => handleInputChange("year", e.target.value)}
                >
                  <option value="">Select your year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>
            </div>
          </div>

          <div className="input-group location">
            <label>Location</label>
            <div className="input-box">
              <MapPin size={18} />
              <input
                type="text"
                placeholder="Enter your city"
                value={formData.location || ""}
                onChange={(e) => handleInputChange("location", e.target.value)}
              />
            </div>
          </div>

          <button className="next-btn" onClick={handleNext} style={{ width: "100%", background: "#4f46e5", color: "white", padding: "14px", border: "none", borderRadius: "10px", fontWeight: "600", fontSize: "16px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "24px", transition: "background 0.2s" }}>
            Next →
          </button>
        </div>

        {/* RIGHT PANEL ILLUSTRATION */}
        <div className="right-section">
          <div className="illustration" style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
            <svg viewBox="0 0 400 350" width="100%" height="100%" style={{ maxHeight: "300px" }}>
              {/* Background soft blob */}
              <path d="M50 150 C50 80, 150 50, 220 80 C290 110, 350 180, 320 250 C290 320, 150 350, 90 300 C30 250, 50 220, 50 150 Z" fill="#F3E8FF" opacity="0.6" />
              
              {/* Plant */}
              <g transform="translate(40, 200)">
                <path d="M10 50 L30 50 L25 80 L15 80 Z" fill="#DDD6FE" />
                <ellipse cx="20" cy="50" rx="10" ry="3" fill="#C4B5FD" />
                <path d="M20 50 C20 30, 5 20, 0 10 C10 20, 20 40, 20 50 Z" fill="#8B5CF6" />
                <path d="M20 50 C20 25, 35 15, 40 5 C30 15, 20 38, 20 50 Z" fill="#a78bfa" />
                <path d="M20 50 C10 40, -5 45, -10 40 C0 42, 12 48, 20 50 Z" fill="#7c3aed" />
              </g>

              {/* Bean bag */}
              <path d="M140 280 C110 280, 100 240, 110 200 C120 160, 150 140, 200 140 C250 140, 280 160, 290 200 C300 240, 290 280, 260 280 Z" fill="#DDD6FE" opacity="0.9" />
              <path d="M150 270 C125 270, 115 235, 125 205 C135 175, 160 155, 200 155 C240 155, 265 175, 275 205 C285 235, 275 270, 250 270 Z" fill="#C4B5FD" />
              <path d="M170 190 C150 190, 140 210, 145 230 C150 250, 170 260, 200 260 C230 260, 250 250, 255 230 C260 210, 250 190, 230 190 Z" fill="#a78bfa" />

              {/* Person sitting */}
              <path d="M160 230 L110 255 L120 265 L170 235 Z" fill="#4B5563" />
              <path d="M240 230 L290 255 L280 265 L230 235 Z" fill="#4B5563" />
              <path d="M110 255 C100 255, 95 260, 100 268 L120 268 Z" fill="#E2E8F0" />
              <path d="M290 255 C300 255, 305 260, 300 268 L280 268 Z" fill="#E2E8F0" />
              
              <rect x="175" y="140" width="50" height="70" rx="25" fill="#8B5CF6" />
              <path d="M175 160 L145 190 L160 200 L185 175 Z" fill="#8B5CF6" />
              <path d="M225 160 L255 190 L240 200 L215 175 Z" fill="#8B5CF6" />
              
              <circle cx="200" cy="115" r="20" fill="#FDE047" />
              <path d="M180 115 C180 95, 220 95, 220 115 C210 115, 205 110, 200 110 C195 110, 190 115, 180 115 Z" fill="#1F2937" />
              
              <polygon points="170,195 230,195 240,215 160,215" fill="#475569" />
              <polygon points="170,195 230,195 220,165 180,165" fill="#64748b" />
              <rect x="185" y="170" width="30" height="20" fill="#E2E8F0" opacity="0.9" />

              {/* Floating profile card */}
              <g transform="translate(260, 40)" opacity="0.95">
                <rect x="0" y="0" width="100" height="80" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
                <circle cx="25" cy="25" r="12" fill="#E0F2FE" />
                <path d="M18 33 C18 29, 32 29, 32 33 Z" fill="#0284C7" />
                <circle cx="25" cy="23" r="5" fill="#0284C7" />
                <rect x="45" y="18" width="45" height="6" rx="3" fill="#E2E8F0" />
                <rect x="45" y="28" width="30" height="4" rx="2" fill="#E2E8F0" />
                <line x1="15" y1="50" x2="85" y2="50" stroke="#F1F5F9" strokeWidth="2" />
                <rect x="15" y="60" width="70" height="4" rx="2" fill="#F1F5F9" />
              </g>
            </svg>
          </div>

          <div className="why-card">
            <div>
              <h3>✨Why is this important?</h3>
              <p>
                This information helps students discover and connect with you
                better.
                <br />• Helps students discover you
                <br />• Improves teammate matching
                <br />• Builds trust in your profile
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="security">
        🔒 Your information is safe and secure with us.
      </footer>
    </div>
  );
}

export default BasicInfo;