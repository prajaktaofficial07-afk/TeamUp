import { useNavigate } from "react-router-dom";
import teamImg from "../assets/team.jpg";

function Hero() {
  const navigate = useNavigate();

  const styles = {
    hero: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "60px",
      gap: "40px",
      background: "#f8fafc",
      flexWrap: "wrap"
    },

    left: {
      flex: 1,
      minWidth: "300px"
    },

    badge: {
      display: "inline-block",
      background: "#e0e7ff",
      color: "#b262de",
      padding: "6px 14px",
      borderRadius: "20px",
      fontSize: "13px",
      marginBottom: "15px",
      fontWeight: 500
    },

    title: {
      fontSize: "48px",
      fontWeight: 700,
      marginBottom: "15px",
      color: "#0f172a",
      lineHeight: "1.2"
    },

    desc: {
      color: "#64748b",
      marginBottom: "25px",
      lineHeight: "1.6",
      fontSize: "16px"
    },

    buttons: {
      display: "flex",
      gap: "15px",
      flexWrap: "wrap"
    },

    primaryBtn: {
      background: "#b262de",
      color: "white",
      padding: "12px 22px",
      borderRadius: "10px",
      border: "none",
      cursor: "pointer",
      fontWeight: 500
    },

    secondaryBtn: {
      background: "white",
      border: "1px solid #cbd5e1",
      padding: "12px 22px",
      borderRadius: "10px",
      cursor: "pointer",
      fontWeight: 500
    },

    right: {
      flex: 1,
      display: "flex",
      justifyContent: "center",
      minWidth: "300px"
    },

    image: {
      height: "310px",
      width: "400px",
      maxWidth: "100%",
      borderRadius: "12px"
    }
  };

  return (
    <section style={styles.hero}>
      
      {/* LEFT */}
      <div style={styles.left}>
        <span style={styles.badge}>
          Connect. Collaborate. Create.
        </span>

        <h1 style={styles.title}>
          Build Amazing Projects with the Right Team
        </h1>

        <p style={styles.desc}>
          TeamUp helps students find teammates, join projects, and collaborate
          on real-world ideas with ease.
        </p>

        <div style={styles.buttons}>
          
          {/* 🚀 MAIN FLOW → Signup page */}
          <button
            style={styles.primaryBtn}
            onClick={() => navigate("/signup")}
          >
            Get Started
          </button>

          {/* optional → go to login */}
          <button
            style={styles.secondaryBtn}
            onClick={() => navigate("/login")}
          >
            Login
          </button>

        </div>
      </div>

      {/* RIGHT */}
      <div style={styles.right}>
        <img
          style={styles.image}
          src={teamImg}
          alt="Team collaboration"
        />
      </div>

    </section>
  );
}

export default Hero;