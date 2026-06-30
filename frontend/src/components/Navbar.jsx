import { useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const styles = {
    navbar: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "18px 60px",
      background: "white",
    },

    navLinks: {
      display: "flex",
      gap: "25px",
      listStyle: "none",
      cursor: "pointer",
    },

    navButtons: {
      display: "flex",
      gap: "12px",
    },

    loginBtn: (active) => ({
      padding: "8px 16px",
      border: active ? "2px solid #b262de" : "1px solid #cbd5e1",
      background: active ? "#f3e8ff" : "white",
      color: active ? "#b262de" : "black",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: active ? "600" : "400",
    }),

    signupBtn: (active) => ({
      padding: "8px 16px",
      background: active ? "#8b3dcb" : "#b262de",
      color: "white",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: active ? "700" : "500",
    }),

    navItem: (active) => ({
      cursor: "pointer",
      color: active ? "#b262de" : "#0f172a",
      fontWeight: active ? "600" : "400",
    }),
  };

  return (
    <nav style={styles.navbar}>
      <h2>👥 TeamUp</h2>

      {/* LINKS */}
      <ul style={styles.navLinks}>
        <li
          style={styles.navItem(location.pathname === "/")}
          onClick={() => navigate("/")}
        >
          Home
        </li>

        <li style={styles.navItem(false)}>Browse Projects</li>
        <li style={styles.navItem(false)}>How it Works</li>
        <li style={styles.navItem(false)}>About Us</li>
      </ul>

      {/* BUTTONS */}
      <div style={styles.navButtons}>
        
        <button
          style={styles.loginBtn(location.pathname === "/login")}
          onClick={() => navigate("/login")}
        >
          Login
        </button>

        <button
          style={styles.signupBtn(location.pathname === "/signup")}
          onClick={() => navigate("/signup")}
        >
          Sign Up
        </button>

      </div>
    </nav>
  );
}

export default Navbar;