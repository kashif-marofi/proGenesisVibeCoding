import {
  CORE_RULES,
  TIMELINE_STEPS,
  QUOTA_TABLE,
  TIE_BREAKER_ORDER,
  ONSITE_BLOCK_SCHEDULE,
} from "../data/rulebookData";

export default function RulebookSection() {
  return (
    <section id="rulebook" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">✦ Official Competition Spec</div>
          <h2 className="section-title">Rulebook, Quota & Onsite Finals</h2>
          <p className="section-subtitle">
            Every valid submission is scored by individual judges on a 0–100
            scale. Top 20% (capped at 12 teams) advance to the onsite Live Boss
            Battle at CEGA, NED University.
          </p>
        </div>

        {/* Core 3 Rules */}
        <div className="grid-3" style={{ marginBottom: "2.5rem" }}>
          {CORE_RULES.map((rule) => (
            <div
              key={rule.number}
              className="glass-card"
              style={{ padding: "1.5rem" }}
            >
              <div
                className="mono"
                style={{
                  color: "var(--accent-gold)",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  marginBottom: "0.5rem",
                }}
              >
                RULE {rule.number}
              </div>
              <h3 style={{ fontSize: "1.12rem", marginBottom: "0.55rem" }}>
                {rule.title}
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.92rem" }}>
                {rule.description}
              </p>
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div
          className="glass-card"
          style={{ padding: "1.75rem", marginBottom: "2.5rem" }}
        >
          <h3
            style={{
              fontSize: "1.18rem",
              marginBottom: "1.15rem",
              color: "var(--accent-gold)",
            }}
          >
            Event Flow & Timeline
          </h3>
          <div className="grid-3">
            {TIMELINE_STEPS.map((step) => (
              <div
                key={step.phase}
                style={{
                  padding: "1rem",
                  borderRadius: "var(--radius-sm)",
                  background: "rgba(13, 6, 26, 0.55)",
                  border: "1px solid rgba(192, 75, 255, 0.18)",
                }}
              >
                <div
                  className="mono"
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--accent-magenta)",
                  }}
                >
                  {step.phase} • {step.date}
                </div>
                <div
                  style={{
                    fontWeight: 700,
                    margin: "0.35rem 0",
                    fontSize: "0.96rem",
                  }}
                >
                  {step.title}
                </div>
                <p style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                  {step.details}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Quota Table & Tie-Breakers */}
        <div className="grid-2" style={{ marginBottom: "2.5rem" }}>
          <div className="glass-card" style={{ padding: "1.6rem" }}>
            <h3 style={{ fontSize: "1.15rem", marginBottom: "0.45rem" }}>
              Shortlist Quota Formula
            </h3>
            <p className="field-hint" style={{ marginBottom: "1rem" }}>
              <code className="mono" style={{ color: "var(--accent-gold)" }}>
                finalist_count = min(round(total_valid * 0.20), 12)
              </code>
            </p>
            <div className="table-scroll">
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "0.9rem",
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid var(--border-subtle)",
                      color: "var(--accent-gold)",
                    }}
                  >
                    <th style={{ textAlign: "left", padding: "0.6rem 0.5rem" }}>
                      Registered Teams
                    </th>
                    <th style={{ textAlign: "left", padding: "0.6rem 0.5rem" }}>
                      20% Quota
                    </th>
                    <th style={{ textAlign: "left", padding: "0.6rem 0.5rem" }}>
                      Finalists
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {QUOTA_TABLE.map((row) => (
                    <tr
                      key={row.teams}
                      style={{
                        borderBottom: "1px solid rgba(192, 75, 255, 0.12)",
                      }}
                    >
                      <td className="mono" style={{ padding: "0.6rem 0.5rem" }}>
                        {row.teams}
                      </td>
                      <td
                        className="mono"
                        style={{
                          padding: "0.6rem 0.5rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {row.quota}
                      </td>
                      <td
                        className="mono"
                        style={{
                          padding: "0.6rem 0.5rem",
                          color: "var(--accent-magenta)",
                          fontWeight: 600,
                        }}
                      >
                        {row.finalists}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-card" style={{ padding: "1.6rem" }}>
            <h3 style={{ fontSize: "1.15rem", marginBottom: "0.45rem" }}>
              Tie-Breaker Priority Order
            </h3>
            <p className="field-hint" style={{ marginBottom: "1rem" }}>
              Applied deterministically when two teams share the exact same
              average score.
            </p>
            <ol
              style={{
                margin: 0,
                paddingLeft: "1.25rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
                color: "var(--text-primary)",
                fontSize: "0.94rem",
              }}
            >
              {TIE_BREAKER_ORDER.map((item, idx) => (
                <li key={item}>
                  <span
                    style={{
                      fontWeight: 600,
                      color: idx === 0 ? "var(--accent-gold)" : "inherit",
                    }}
                  >
                    {item}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Onsite 3-Hour Block */}
        <div
          id="finals-block"
          className="glass-card"
          style={{ padding: "1.75rem" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
              flexWrap: "wrap",
              marginBottom: "1.1rem",
            }}
          >
            <div>
              <h3 style={{ fontSize: "1.2rem" }}>
                Onsite 3-Hour Finals Block (12 Finalists Max)
              </h3>
              <p className="field-hint">
                16–17 Jan 2027 • CEGA, NED University
              </p>
            </div>
            <span className="badge">Total: 180 min</span>
          </div>
          <div className="table-scroll">
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.9rem",
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: "1px solid var(--border-subtle)",
                    color: "var(--accent-gold)",
                  }}
                >
                  <th style={{ textAlign: "left", padding: "0.65rem 0.5rem" }}>
                    Time
                  </th>
                  <th style={{ textAlign: "left", padding: "0.65rem 0.5rem" }}>
                    Segment
                  </th>
                  <th style={{ textAlign: "right", padding: "0.65rem 0.5rem" }}>
                    Duration
                  </th>
                </tr>
              </thead>
              <tbody>
                {ONSITE_BLOCK_SCHEDULE.map((row) => (
                  <tr
                    key={row.time}
                    style={{
                      borderBottom: "1px solid rgba(192, 75, 255, 0.12)",
                    }}
                  >
                    <td
                      className="mono"
                      style={{
                        padding: "0.65rem 0.5rem",
                        whiteSpace: "nowrap",
                        color: "var(--accent-magenta)",
                      }}
                    >
                      {row.time}
                    </td>
                    <td style={{ padding: "0.65rem 0.5rem" }}>{row.segment}</td>
                    <td
                      className="mono"
                      style={{
                        padding: "0.65rem 0.5rem",
                        textAlign: "right",
                        color: "var(--text-muted)",
                      }}
                    >
                      {row.duration}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
