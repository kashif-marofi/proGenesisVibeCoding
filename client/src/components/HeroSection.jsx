import { useEffect, useState } from "react";
import { EVENT_META } from "../data/rulebookData";

function getTimeLeft(deadlineIso) {
  const targetMs = Date.parse(deadlineIso);
  if (!Number.isFinite(targetMs)) {
    return { expired: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diffMs = targetMs - Date.now();
  if (diffMs <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { expired: false, days, hours, minutes, seconds };
}

function pad(num) {
  return String(num).padStart(2, "0");
}

function getPktNowLabel() {
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date());
}

export default function HeroSection({ health }) {
  const deadlineIso = health?.deadlineUtc || EVENT_META.deadlineIsoUtc;
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(deadlineIso));
  const [pktClock, setPktClock] = useState(() => getPktNowLabel());

  useEffect(() => {
    const tick = () => {
      setTimeLeft(getTimeLeft(deadlineIso));
      setPktClock(getPktNowLabel());
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [deadlineIso]);

  const isClosed = Boolean(
    (health?.isPastDeadline || timeLeft.expired) &&
    !health?.allowLateSubmissions,
  );

  const units = [
    { label: "Days", value: pad(timeLeft.days) },
    { label: "Hours", value: pad(timeLeft.hours) },
    { label: "Minutes", value: pad(timeLeft.minutes) },
    { label: "Seconds", value: pad(timeLeft.seconds) },
  ];

  return (
    <section
      style={{
        padding: "4.5rem 0 3.25rem",
        textAlign: "center",
      }}
    >
      <div className="container" style={{ maxWidth: "900px" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            flexWrap: "wrap",
            justifyContent: "center",
            marginBottom: "1.25rem",
          }}
        >
          <span className="badge">✦ {EVENT_META.tagline}</span>
          <span className="badge badge-violet">
            {EVENT_META.dates} • {EVENT_META.venue}
          </span>
          {health && (
            <span
              className={`badge ${isClosed ? "badge-danger" : "badge-success"}`}
            >
              {isClosed ? "Submissions Closed" : "Submissions Open"}
            </span>
          )}
        </div>

        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(2.25rem, 5.5vw, 4rem)",
            fontWeight: 800,
            lineHeight: 1.1,
            marginBottom: "1.15rem",
            background:
              "linear-gradient(135deg, #f5f2fa 0%, #e08bff 52%, #e6d3a3 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {EVENT_META.moduleName}
        </h1>

        <p
          style={{
            fontSize: "clamp(1rem, 2vw, 1.18rem)",
            color: "var(--text-muted)",
            maxWidth: "680px",
            margin: "0 auto 2rem",
          }}
        >
          Build a working web or mobile application, orchestrate AI effectively,
          and compete for a spot among the top{" "}
          <strong style={{ color: "var(--accent-gold)" }}>
            {EVENT_META.shortlistPercent}% (max {EVENT_META.maxFinalists}{" "}
            finalists)
          </strong>{" "}
          at the onsite Live Boss Battle.
        </p>

        {/* Live PKT Countdown Card */}
        <div
          className="glass-card"
          style={{
            maxWidth: "620px",
            margin: "0 auto 2rem",
            padding: "1.25rem 1.5rem",
            borderColor: isClosed
              ? "rgba(255, 77, 109, 0.45)"
              : "var(--border-glow)",
          }}
        >
          <div
            className="mono"
            style={{
              fontSize: "0.75rem",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: isClosed ? "var(--color-danger)" : "var(--accent-gold)",
              marginBottom: "0.85rem",
            }}
          >
            {isClosed
              ? "Submission Window Closed"
              : "Time Remaining Until Submission Cutoff (PKT)"}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: "0.75rem",
            }}
          >
            {units.map((unit) => (
              <div
                key={unit.label}
                style={{
                  padding: "0.75rem 0.5rem",
                  borderRadius: "var(--radius-sm)",
                  background: "rgba(13, 6, 26, 0.72)",
                  border: "1px solid rgba(192, 75, 255, 0.24)",
                }}
              >
                <div
                  className="mono"
                  style={{
                    fontSize: "clamp(1.45rem, 3.2vw, 2.05rem)",
                    fontWeight: 700,
                    lineHeight: 1.1,
                    color: isClosed
                      ? "var(--color-danger)"
                      : "var(--text-primary)",
                  }}
                >
                  {unit.value}
                </div>
                <div
                  style={{
                    fontSize: "0.7rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: "var(--text-muted)",
                    marginTop: "0.3rem",
                  }}
                >
                  {unit.label}
                </div>
              </div>
            ))}
          </div>

          <div
            className="mono"
            style={{
              fontSize: "0.74rem",
              color: "var(--text-muted)",
              marginTop: "0.85rem",
            }}
          >
            Current PKT:{" "}
            <span style={{ color: "var(--accent-magenta)" }}>{pktClock}</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "0.9rem",
            justifyContent: "center",
            flexWrap: "wrap",
            marginBottom: "2.5rem",
          }}
        >
          <a href="#submit" className="btn btn-primary">
            Submit Project Links →
          </a>
          <a href="#rulebook" className="btn btn-outline">
            Read Rulebook & Quota
          </a>
        </div>

        <div className="grid-3">
          <div className="glass-card" style={{ padding: "1.15rem" }}>
            <div className="field-hint" style={{ marginBottom: "0.3rem" }}>
              Submission Cutoff (PKT)
            </div>
            <div
              className="mono"
              style={{ fontSize: "0.95rem", color: "var(--accent-gold)" }}
            >
              {EVENT_META.deadlineLabel}
            </div>
          </div>

          <div className="glass-card" style={{ padding: "1.15rem" }}>
            <div className="field-hint" style={{ marginBottom: "0.3rem" }}>
              Shortlist Quota
            </div>
            <div
              className="mono"
              style={{ fontSize: "0.95rem", color: "var(--accent-magenta)" }}
            >
              Top {EVENT_META.shortlistPercent}% • Cap {EVENT_META.maxFinalists}{" "}
              Finalists
            </div>
          </div>

          <div className="glass-card" style={{ padding: "1.15rem" }}>
            <div className="field-hint" style={{ marginBottom: "0.3rem" }}>
              Shortlist Announcement
            </div>
            <div
              className="mono"
              style={{ fontSize: "0.95rem", color: "var(--text-primary)" }}
            >
              {EVENT_META.shortlistAnnouncement}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
