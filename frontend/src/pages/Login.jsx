import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, firebaseLogin } from "../services/authService";
import { Mail, Lock, ArrowRight, AlertCircle } from "lucide-react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider, githubProvider, isConfigured } from "../firebase";
import "../styles/Auth.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async () => {
    try {
      setError("");

      // Validate local form
      if (!email.trim() || !password.trim()) {
        setError("Please enter both email and password.");
        return;
      }

      try {
        const data = await loginUser({
          email,
          password,
        });
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        alert("Login Successful!");
        navigate("/");
      } catch (apiErr) {
        setError(apiErr.message || "Connection to backend server failed.");
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    }
  };

  const handleSocialLogin = async (provider) => {
    try {
      setError("");

      if (!isConfigured) {
        setError("Social login is not configured. Please create a .env file with your Firebase credentials inside the frontend/ directory.");
        return;
      }

      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      if (!user.email) {
        throw new Error("Your social account must have an email associated with it.");
      }

      const data = await firebaseLogin({
        email: user.email,
        fullName: user.displayName || user.email.split("@")[0],
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      alert("Login Successful!");
      navigate("/");
    } catch (err) {
      console.error("Social login error:", err);
      if (err.code === "auth/popup-closed-by-user") {
        setError("Sign-in popup closed before completion.");
      } else {
        setError(err.message || "Social login failed.");
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Left Panel: Form */}
        <div className="auth-form-section">
          <div className="auth-logo">
            <span className="auth-logo-icon">👥</span>
            <h2>
              Team<span style={{ color: "#b262de" }}>Up</span>
            </h2>
          </div>

          <div className="auth-header">
            <h1>Welcome Back</h1>
            <p>Enter your details to log in to your account.</p>
          </div>

          {/* Validation Error */}
          {error && (
            <div className="auth-error-box">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="auth-inputs">
            {/* Email Address */}
            <div className="auth-input-group">
              <label>Email Address</label>
              <div className="auth-input-box">
                <Mail size={18} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* Password */}
            <div className="auth-input-group">
              <label>Password</label>
              <div className="auth-input-box">
                <Lock size={18} />
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button className="auth-submit-btn" onClick={handleLogin}>
            Log In <ArrowRight size={16} />
          </button>

          <div className="social-separator">
            <span>Or continue with</span>
          </div>

          <div className="social-auth-grid">
            <button className="social-auth-btn" onClick={() => handleSocialLogin(googleProvider)}>
              <svg viewBox="0 0 24 24" className="social-logo-svg">
                <path fill="#EA4335" d="M12 5.04c1.64 0 3.12.56 4.28 1.67l3.2-3.2C17.52 1.58 14.96 1 12 1 7.35 1 3.37 3.65 1.44 7.52l3.88 3A8.02 8.02 0 0 1 12 5.04z" />
                <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.45h6.44a5.5 5.5 0 0 1-2.39 3.61l3.7 2.87c2.16-2 3.4-4.94 3.4-8.58z" />
                <path fill="#FBBC05" d="M5.32 14.52a8.03 8.03 0 0 1 0-5.04l-3.88-3a11.98 11.98 0 0 0 0 11.04l3.88-3z" />
                <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.7-2.87c-1.03.69-2.35 1.1-4.26 1.1-3.28 0-6.06-2.22-7.05-5.21l-3.88 3A11.97 11.97 0 0 0 12 23z" />
              </svg>
              Google
            </button>
            <button className="social-auth-btn" onClick={() => handleSocialLogin(githubProvider)}>
              <svg viewBox="0 0 24 24" className="social-logo-svg" fill="currentColor">
                <path d="M12 1.27a11 11 0 0 0-3.48 21.46c.55.09.75-.24.75-.53v-2c-3.05.66-3.7-1.47-3.7-1.47-.5-1.27-1.22-1.61-1.22-1.61-.99-.68.08-.66.08-.66 1.1.08 1.68 1.13 1.68 1.13.98 1.68 2.58 1.19 3.2.92.1-.71.39-1.2.7-1.47-2.44-.27-5-1.22-5-5.43 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.9 0 0 .92-.3 3 1.12a10.43 10.43 0 0 1 5.5 0c2.1-1.42 3-1.12 3-1.12.6 1.5.22 2.62.11 2.9.7.77 1.13 1.75 1.13 2.95 0 4.22-2.58 5.15-5.05 5.42.39.34.74 1 .74 2v3c0 .29.2.62.75.52A11 11 0 0 0 12 1.27z" />
              </svg>
              GitHub
            </button>
          </div>

          <p className="auth-footer-link">
            New to TeamUp? <span onClick={() => navigate("/signup")}>Sign Up</span>
          </p>
        </div>

        {/* Right Panel: Illustration */}
        <div className="auth-illustration-section">
          {/* Custom SVG Collaboration Graphic */}
          <svg viewBox="0 0 200 200" style={{ width: "180px", height: "180px" }}>
            <circle cx="100" cy="100" r="80" fill="rgba(255,255,255,0.08)" />
            <circle cx="100" cy="90" r="28" fill="rgba(255,255,255,0.2)" />
            <circle cx="60" cy="120" r="22" fill="rgba(255,255,255,0.15)" />
            <circle cx="140" cy="120" r="22" fill="rgba(255,255,255,0.15)" />
            
            {/* Connection Lines */}
            <line x1="100" y1="90" x2="60" y2="120" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="4" />
            <line x1="100" y1="90" x2="140" y2="120" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="4" />
            <line x1="60" y1="120" x2="140" y2="120" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="4" />

            {/* Checkmark icon nodes */}
            <circle cx="100" cy="90" r="6" fill="#10B981" />
            <circle cx="60" cy="120" r="6" fill="#F59E0B" />
            <circle cx="140" cy="120" r="6" fill="#6366F1" />
          </svg>

          <h3>Find Your Teammates</h3>
          <p>
            Connect with skilled developers, designers, and managers at your college.
          </p>
        </div>
      </div>
      
      <footer className="auth-footer">
        <p>© {new Date().getFullYear()} TeamUp. All rights reserved.</p>
        <div className="auth-footer-links">
          <a href="#help">Help Center</a>
          <span>•</span>
          <a href="#terms">Terms of Service</a>
          <span>•</span>
          <a href="#privacy">Privacy Policy</a>
        </div>
      </footer>
    </div>
  );
}

export default Login;