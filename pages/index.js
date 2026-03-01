import { useEffect, useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("Firing up your brief...");
  const dots = ["", ".", "..", "..."];
  const [dot, setDot] = useState(0);

  useEffect(() => {
    // Animated dots
    const interval = setInterval(() => setDot((d) => (d + 1) % 4), 500);

    // Status messages to keep the user informed while Claude searches + writes
    const messages = [
      { t: 2000, msg: "Searching world news..." },
      { t: 6000, msg: "Checking defense & markets..." },
      { t: 12000, msg: "Scanning Kalshi & tech..." },
      { t: 20000, msg: "Claude is writing your brief..." },
      { t: 35000, msg: "Almost there — polishing..." },
    ];
    const timers = messages.map(({ t, msg }) =>
      setTimeout(() => setStatus(msg), t)
    );

    // Fetch the brief — API returns full HTML
    fetch("/api/brief")
      .then((res) => res.text())
      .then((html) => {
        // Replace the entire page with Claude's generated HTML
        document.open();
        document.write(html);
        document.close();
      })
      .catch(() => {
        setStatus("Something went wrong. Refreshing...");
        setTimeout(() => window.location.reload(), 2000);
      });

    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>
          THE <span style={styles.logoAccent}>DAILY BRIEF</span>
        </div>
        <div style={styles.spinner} />
        <p style={styles.status}>
          {status}
          {dots[dot]}
        </p>
        <p style={styles.sub}>
          Claude is searching the web &amp; generating your personalized brief.
          <br />
          First load takes ~30–60 seconds · Subsequent loads are instant (cached).
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    background: "#0d0f14",
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    margin: 0,
  },
  card: {
    background: "#13161e",
    border: "1px solid #1f2330",
    borderRadius: 12,
    padding: "48px 40px",
    maxWidth: 420,
    textAlign: "center",
  },
  logo: {
    fontSize: 20,
    fontWeight: 800,
    color: "#f1f3f9",
    marginBottom: 32,
    letterSpacing: -0.5,
  },
  logoAccent: { color: "#e8c566" },
  spinner: {
    width: 40,
    height: 40,
    border: "3px solid #1f2330",
    borderTop: "3px solid #e8c566",
    borderRadius: "50%",
    margin: "0 auto 24px",
    animation: "spin 0.9s linear infinite",
  },
  status: {
    color: "#f1f3f9",
    fontSize: 15,
    fontWeight: 600,
    marginBottom: 12,
    minHeight: 24,
  },
  sub: {
    color: "#6b7280",
    fontSize: 13,
    lineHeight: 1.6,
  },
};
