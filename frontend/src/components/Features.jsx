const data = [
  {
    title: "Find Teammates",
    desc: "Connect with students who have the skills you need.",
    bg: "#f8fafc",
    color: "#4f46e5",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
          d="M16 11c1.66 0 3-1.79 3-4s-1.34-4-3-4-3 1.79-3 4 1.34 4 3 4ZM8 11c1.66 0 3-1.79 3-4S9.66 3 8 3 5 4.79 5 7s1.34 4 3 4Z"
          stroke="#4f46e5"
          strokeWidth="2"
        />
        <path
          d="M2 21c0-3.31 3.58-6 8-6s8 2.69 8 6"
          stroke="#4f46e5"
          strokeWidth="2"
        />
      </svg>
    ),
  },
  {
    title: "Join Projects",
    desc: "Discover exciting projects, hackathons, and ideas.",
    bg: "#ecfdf5",
    color: "#16a34a",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2v20"
          stroke="#16a34a"
          strokeWidth="2"
        />
        <path
          d="M5 9l7-7 7 7"
          stroke="#16a34a"
          strokeWidth="2"
        />
      </svg>
    ),
  },
  {
    title: "Collaborate",
    desc: "Build teams and turn ideas into reality.",
    bg: "#fffbeb",
    color: "#f59e0b",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
          d="M17 20h5v-2a4 4 0 0 0-5-3.87"
          stroke="#f59e0b"
          strokeWidth="2"
        />
        <path
          d="M9 20h6v-2a6 6 0 0 0-6-6"
          stroke="#f59e0b"
          strokeWidth="2"
        />
        <circle cx="9" cy="7" r="4" stroke="#f59e0b" strokeWidth="2" />
      </svg>
    ),
  },
];

function Features() {
  const styles = {
    section: {
      display: "flex",
      justifyContent: "center",
      gap: "25px",
      padding: "60px 40px",
      flexWrap: "wrap",
      background: "#f8fafc",
    },

    card: {
      width: "280px",
      background: "#fff",
      borderRadius: "16px",
      padding: "25px",
      border: "1px solid #eef0f3",
      boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
      transition: "0.3s",
      cursor: "pointer",
    },

    iconBox: (bg) => ({
      width: "45px",
      height: "45px",
      borderRadius: "12px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: bg,
      marginBottom: "15px",
    }),

    title: {
      fontSize: "18px",
      fontWeight: "700",
      marginBottom: "10px",
      color: "#0f172a",
    },

    desc: {
      fontSize: "14px",
      color: "#64748b",
      lineHeight: "1.5",
    },
  };

  return (
    <div style={styles.section}>
      {data.map((item, index) => (
        <div
          key={index}
          style={styles.card}
          onMouseOver={(e) =>
            (e.currentTarget.style.transform = "translateY(-6px)")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.transform = "translateY(0)")
          }
        >
          <div style={styles.iconBox(item.bg)}>
            {item.icon}
          </div>

          <h3 style={styles.title}>{item.title}</h3>
          <p style={styles.desc}>{item.desc}</p>
        </div>
      ))}
    </div>
  );
}

export default Features;