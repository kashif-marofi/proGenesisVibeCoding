import { useState } from "react";

export default function EvaluatorTable({
  submissions,
  currentJudge,
  onSaveScore,
  onToggleFinalist,
  onDelete,
  allowManualOverride,
}) {
  const [editing, setEditing] = useState(null);
  const [scoreForm, setScoreForm] = useState({
    score: "",
    liveBossBattle: 0,
    functionality: 0,
    aiOrchestration: 0,
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  const openScorer = (sub) => {
    const existing = sub.evaluations?.find(
      (e) => e.judgeId === currentJudge?.id,
    );
    setScoreForm({
      score: existing ? existing.score : "",
      liveBossBattle: existing?.tieBreakers?.liveBossBattle ?? 0,
      functionality: existing?.tieBreakers?.functionality ?? 0,
      aiOrchestration: existing?.tieBreakers?.aiOrchestration ?? 0,
      notes: existing?.notes ?? "",
    });
    setEditing(sub);
  };

  const handleScoreSubmit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await onSaveScore(editing._id, {
        score: Number(scoreForm.score),
        liveBossBattle: Number(scoreForm.liveBossBattle),
        functionality: Number(scoreForm.functionality),
        aiOrchestration: Number(scoreForm.aiOrchestration),
        notes: scoreForm.notes,
      });
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const isHead = currentJudge?.role === "head";
  const canToggleFinalist = isHead || allowManualOverride;

  return (
    <div className="glass-card" style={{ padding: "1.25rem" }}>
      <div className="table-scroll">
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "0.88rem",
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: "1px solid var(--border-subtle)",
                color: "var(--accent-gold)",
              }}
            >
              <th style={{ textAlign: "left", padding: "0.7rem 0.5rem" }}>#</th>
              <th style={{ textAlign: "left", padding: "0.7rem 0.5rem" }}>
                Team / Project
              </th>
              <th style={{ textAlign: "left", padding: "0.7rem 0.5rem" }}>
                Links
              </th>
              <th style={{ textAlign: "center", padding: "0.7rem 0.5rem" }}>
                Avg / Med
              </th>
              <th style={{ textAlign: "center", padding: "0.7rem 0.5rem" }}>
                Judges
              </th>
              <th style={{ textAlign: "center", padding: "0.7rem 0.5rem" }}>
                Status
              </th>
              <th style={{ textAlign: "right", padding: "0.7rem 0.5rem" }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {submissions.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  style={{
                    textAlign: "center",
                    padding: "2rem",
                    color: "var(--text-muted)",
                  }}
                >
                  No submissions match the current filters.
                </td>
              </tr>
            ) : (
              submissions.map((sub) => (
                <tr
                  key={sub._id}
                  style={{ borderBottom: "1px solid rgba(192, 75, 255, 0.12)" }}
                >
                  <td
                    className="mono"
                    style={{
                      padding: "0.75rem 0.5rem",
                      color: "var(--accent-gold)",
                    }}
                  >
                    {sub.rank}
                  </td>
                  <td style={{ padding: "0.75rem 0.5rem" }}>
                    <div style={{ fontWeight: 700 }}>{sub.teamName}</div>
                    <div
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      {sub.projectTitle} • {sub.institution}
                    </div>
                    <div
                      className="mono"
                      style={{
                        fontSize: "0.72rem",
                        color: "var(--text-muted)",
                        marginTop: "0.15rem",
                      }}
                    >
                      {sub.submittedAtPkt}
                    </div>
                  </td>
                  <td style={{ padding: "0.75rem 0.5rem" }}>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.2rem",
                        fontSize: "0.78rem",
                      }}
                    >
                      <a
                        href={sub.deployedUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Live Site ↗
                      </a>
                      <a href={sub.repoUrl} target="_blank" rel="noreferrer">
                        Git Repo ↗
                      </a>
                      {sub.appLink && (
                        <a href={sub.appLink} target="_blank" rel="noreferrer">
                          Demo Link ↗
                        </a>
                      )}
                    </div>
                  </td>
                  <td
                    className="mono"
                    style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}
                  >
                    <div
                      style={{
                        fontWeight: 700,
                        color: sub.isFinalist
                          ? "var(--color-success)"
                          : "var(--text-primary)",
                      }}
                    >
                      {sub.averageScore ?? "—"}
                    </div>
                    <div
                      style={{
                        fontSize: "0.74rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      med: {sub.medianScore ?? "—"}
                    </div>
                  </td>
                  <td
                    className="mono"
                    style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}
                  >
                    {sub.evaluations?.length ?? 0}
                  </td>
                  <td
                    style={{ padding: "0.75rem 0.5rem", textAlign: "center" }}
                  >
                    <span
                      className={`badge ${
                        sub.isFinalist
                          ? "badge-success"
                          : sub.status === "rejected"
                            ? "badge-danger"
                            : "badge-violet"
                      }`}
                    >
                      {sub.isFinalist ? "FINALIST" : sub.status.toUpperCase()}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "0.75rem 0.5rem",
                      textAlign: "right",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <div
                      style={{
                        display: "inline-flex",
                        gap: "0.45rem",
                        flexWrap: "wrap",
                        justifyContent: "flex-end",
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => openScorer(sub)}
                      >
                        Score
                      </button>
                      {canToggleFinalist && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() =>
                            onToggleFinalist(sub._id, !sub.isFinalist)
                          }
                        >
                          {sub.isFinalist ? "Unflag" : "Finalist"}
                        </button>
                      )}
                      {isHead && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => onDelete(sub._id, sub.teamName)}
                        >
                          Del
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Inline Score Editor Panel */}
      {editing && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1.25rem",
            borderRadius: "var(--radius-sm)",
            background: "rgba(13, 6, 26, 0.92)",
            border: "1px solid var(--accent-amethyst)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1rem",
            }}
          >
            <h4 style={{ fontSize: "1rem" }}>
              Score:{" "}
              <span style={{ color: "var(--accent-gold)" }}>
                {editing.teamName}
              </span>{" "}
              — {editing.projectTitle}
            </h4>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setEditing(null)}
            >
              Close
            </button>
          </div>
          <form
            onSubmit={handleScoreSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}
          >
            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">Overall Score (0–100) *</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.5"
                  className="input mono"
                  required
                  value={scoreForm.score}
                  onChange={(e) =>
                    setScoreForm((p) => ({ ...p, score: e.target.value }))
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  Tie-Breaker 1: Live Boss Battle (0–100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="input mono"
                  value={scoreForm.liveBossBattle}
                  onChange={(e) =>
                    setScoreForm((p) => ({
                      ...p,
                      liveBossBattle: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  Tie-Breaker 2: Functionality (0–100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="input mono"
                  value={scoreForm.functionality}
                  onChange={(e) =>
                    setScoreForm((p) => ({
                      ...p,
                      functionality: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  Tie-Breaker 3: AI Orchestration (0–100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="input mono"
                  value={scoreForm.aiOrchestration}
                  onChange={(e) =>
                    setScoreForm((p) => ({
                      ...p,
                      aiOrchestration: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">Judge Notes</label>
              <textarea
                className="textarea"
                style={{ minHeight: "75px" }}
                value={scoreForm.notes}
                onChange={(e) =>
                  setScoreForm((p) => ({ ...p, notes: e.target.value }))
                }
                placeholder="Strengths, deployment notes, or issues spotted..."
              />
            </div>
            <div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save My Evaluation"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
