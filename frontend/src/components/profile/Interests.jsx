import { useState } from "react";
import Stepper from "./Stepper";
import "../../styles/Interests.css";
import {
  Heart,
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
  Check,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Users,
  Target,
  Star,
} from "lucide-react";

const INTEREST_ITEMS = [
  {
    id: "web-dev",
    title: "Web Development",
    desc: "Building websites and web applications",
    icon: <Globe size={20} />,
  },
  {
    id: "mobile-dev",
    title: "Mobile Development",
    desc: "Creating mobile apps for iOS and Android",
    icon: <Smartphone size={20} />,
  },
  {
    id: "ai",
    title: "Artificial Intelligence",
    desc: "Machine learning, deep learning and AI",
    icon: <Bot size={20} />,
  },
  {
    id: "data-science",
    title: "Data Science",
    desc: "Analyzing data and extracting insights",
    icon: <BarChart3 size={20} />,
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    desc: "Security, ethical hacking and protection",
    icon: <Shield size={20} />,
  },
  {
    id: "cloud-computing",
    title: "Cloud Computing",
    desc: "Cloud platforms and devops technologies",
    icon: <Cloud size={20} />,
  },
  {
    id: "uiux-design",
    title: "UI/UX Design",
    desc: "Designing beautiful and user-friendly interfaces",
    icon: <Palette size={20} />,
  },
  {
    id: "open-source",
    title: "Open Source",
    desc: "Contributing to open source projects",
    icon: <Code2 size={20} />,
  },
  {
    id: "startups",
    title: "Startups",
    desc: "Building products and startup ideas",
    icon: <Rocket size={20} />,
  },
  {
    id: "hackathons",
    title: "Hackathons",
    desc: "Participating in coding competitions",
    icon: <Trophy size={20} />,
  },
  {
    id: "game-dev",
    title: "Game Development",
    desc: "Designing and building games",
    icon: <Gamepad2 size={20} />,
  },
  {
    id: "other",
    title: "Other",
    desc: "Something else that interests you",
    icon: <Megaphone size={20} />,
  },
];

const BENEFITS = [
  {
    icon: <Users size={18} />,
    tone: "blue",
    title: "Get better project recommendations",
  },
  {
    icon: <Target size={18} />,
    tone: "green",
    title: "Connect with like-minded teammates",
  },
  {
    icon: <Star size={18} />,
    tone: "yellow",
    title: "Discover opportunities that match your passion",
  },
];

function Interests({ formData, setFormData, nextStep, prevStep }) {
  const [selected, setSelected] = useState(
    new Set(formData.interests && formData.interests.length > 0 ? formData.interests : ["web-dev", "ai", "uiux-design", "open-source", "hackathons"])
  );

  const toggleInterest = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleNext = () => {
    setFormData((prev) => ({
      ...prev,
      interests: Array.from(selected),
    }));
    nextStep();
  };

  const handleBack = () => {
    setFormData((prev) => ({
      ...prev,
      interests: Array.from(selected),
    }));
    prevStep();
  };

  return (
    <div className="interests-page">
      <header className="topbar">
        <div className="brand">
          <span className="brand__icon">
            <Users size={20} />
          </span>
          <span className="brand__name">
            Team<span className="brand__accent">Up</span>
          </span>
        </div>
        <span className="topbar__step">Step 3 of 4</span>
      </header>

      <main className="panel">
        <div className="panel__intro">
          <h1>Complete your profile</h1>
          <p>Help others know you better. It only takes a few steps.</p>
        </div>

        <Stepper currentStep={3} />

        <div className="content-grid">
          <section className="interests-card" aria-labelledby="interests-heading">
            <div className="interests-card__header">
              <span className="interests-card__icon">
                <Heart size={22} fill="#7c3aed" />
              </span>
              <div>
                <h2 id="interests-heading">Your Interests</h2>
                <p>Select the areas that excite you the most.</p>
              </div>
            </div>

            <div className="interests-grid">
              {INTEREST_ITEMS.map((item) => {
                const isSelected = selected.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`interest-item ${isSelected ? "interest-item--selected" : ""}`}
                    onClick={() => toggleInterest(item.id)}
                    aria-pressed={isSelected}
                  >
                    <div className="interest-item__content">
                      <span className="interest-item__icon">{item.icon}</span>
                      <div className="interest-item__text">
                        <h3>{item.title}</h3>
                        <p>{item.desc}</p>
                      </div>
                    </div>
                    <span className="interest-item__check">
                      {isSelected && <Check size={10} strokeWidth={4} />}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="interests-note">
              ℹ️ You can update your interests anytime from your profile.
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

          <aside className="sidebar" aria-label="Why add interests">
            {/* SVG Illustration of student sitting cross-legged */}
            <div className="illustration" style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: "20px" }}>
              <svg viewBox="0 0 240 220" className="illustration__art" aria-hidden="true" style={{ maxHeight: "200px" }}>
                <ellipse cx="120" cy="190" rx="90" ry="10" fill="#E2E8F0" opacity="0.6" />
                
                {/* Floating bubble - Heart */}
                <circle cx="50" cy="90" r="18" fill="#FEE2E2" />
                <path d="M50 96 C45 92, 40 88, 40 82 C40 78, 44 74, 48 74 C50 74, 52 76, 53 78 C54 76, 56 74, 58 74 C62 74, 66 78, 66 82 C66 88, 61 92, 56 96 L53 99 Z" fill="#EF4444" transform="scale(0.5) translate(46, 75)" />

                {/* Floating bubble - Lightbulb */}
                <circle cx="190" cy="80" r="18" fill="#FEF9C3" />
                <path d="M190 70 A6 6 0 0 1 196 76 C196 80, 193 82, 192 84 L192 87 L188 87 L188 84 C187 82, 184 80, 184 76 A6 6 0 0 1 190 70 Z" fill="#EAB308" />

                {/* Floating bubble - Rocket */}
                <circle cx="120" cy="40" r="18" fill="#DBEAFE" />
                <path d="M120 28 L126 38 L120 35 L114 38 Z" fill="#2563EB" />
                <rect x="117" y="34" width="6" height="12" fill="#2563EB" />

                {/* Plant */}
                <rect x="15" y="150" width="20" height="20" rx="3" fill="#CBD5E1" />
                <path d="M25 152c-2-8-1-16 4-21 1 7-1 14-4 21Z" fill="#34D399" />
                <path d="M25 152c2-6 8-10 14-10-1 6-6 10-14 10Z" fill="#10B981" />

                {/* Torso sitting cross-legged */}
                <path d="M70 178c0-30 20-48 50-48s50 18 50 48H70Z" fill="#6366F1" />
                <circle cx="120" cy="104" r="18" fill="#FBCFA0" />
                <path d="M104 100c-1-15 10-25 16-25s17 10 16 25c-5-5-10-8-16-8s-12 3-16 8Z" fill="#1F2937" />

                {/* Crossed legs */}
                <path d="M75 178c-5 0-10 5-5 12c10 14 30 14 40 12 L100 165 Z" fill="#4338CA" />
                <path d="M165 178c5 0 10 5 5 12c-10 14-30 14-40 12 L140 165 Z" fill="#4338CA" />

                {/* Laptop */}
                <rect x="95" y="145" width="50" height="30" rx="3" fill="#312E81" />
                <rect x="98" y="148" width="44" height="22" rx="2" fill="#818CF8" />
                <path d="M90 174h60l4 4H86l4-4Z" fill="#4338CA" />
              </svg>
            </div>

            <h3 className="sidebar__heading">Why add interests?</h3>
            <ul className="benefits">
              {BENEFITS.map((b, i) => (
                <li key={i} className="benefits__item">
                  <span className={`benefits__icon benefits__icon--${b.tone}`}>{b.icon}</span>
                  <p style={{ margin: 0, fontSize: "14px", color: "#475569" }}>{b.title}</p>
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

export default Interests;