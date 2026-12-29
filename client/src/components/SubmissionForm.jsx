import { useState } from "react";
import { api } from "../services/api";
import { EVENT_META } from "../data/rulebookData";

const INITIAL_FORM = {
  teamName: "",
  projectTitle: "",
  leaderName: "",
  leaderEmail: "",
  leaderPhone: "",
  institution: "NED University",
  teamSize: 1,
  members: "",
  problemTrack: "Karachi Local Impact",
  summary: "",
  deployedUrl: "",
  repoUrl: "",
  appLink: "",
};

export default function SubmissionForm({ health }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const isClosed = Boolean(
    health?.isPastDeadline && !health?.allowLateSubmissions,
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "teamSize" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await api.createSubmission(form);
      setReceipt(res.submission);
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(
        err.message || "Could not submit project. Please check your fields.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="submit" className="section">
      <div className="container" style={{ maxWidth: "860px" }}>
        <div className="section-header">
          <div className="section-eyebrow">✦ Links-Only Portal</div>
          <h2 className="section-title">Submit Your Project</h2>
          <p className="section-subtitle">
            Cutoff:{" "}
            <strong style={{ color: "var(--accent-gold)" }}>
              {EVENT_META.deadlineLabel}
            </strong>
            . No file uploads—submit your live deployment URL, Git repository,
            and optional demo link.
          </p>
        </div>

        <div className="glass-card" style={{ padding: "2rem" }}>
          {isClosed && (
            <div
              className="alert alert-error"
              style={{ marginBottom: "1.25rem" }}
            >
              The submission deadline ({EVENT_META.deadlineLabel}) has passed.
              New entries are locked.
            </div>
          )}

          {error && (
            <div
              className="alert alert-error"
              style={{ marginBottom: "1.25rem" }}
            >
              {error}
            </div>
          )}

          {receipt && (
            <div
              className="alert alert-success"
              style={{ marginBottom: "1.25rem" }}
            >
              <strong>Submission received!</strong>{" "}
              <span className="mono">{receipt.teamName}</span> —{" "}
              <em>{receipt.projectTitle}</em> recorded at{" "}
              <span className="mono">{receipt.submittedAtPkt}</span> (PKT).
              {receipt.isLate ? " (Flagged as late submission.)" : ""}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}
          >
            <div className="grid-2">
              <div className="field-group">
                <label className="field-label" htmlFor="teamName">
                  Team Name *
                </label>
                <input
                  id="teamName"
                  name="teamName"
                  className="input"
                  value={form.teamName}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Circuit Breakers"
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="projectTitle">
                  Project Title *
                </label>
                <input
                  id="projectTitle"
                  name="projectTitle"
                  className="input"
                  value={form.projectTitle}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Karachi Transit Pulse"
                />
              </div>
            </div>

            <div className="grid-3">
              <div className="field-group">
                <label className="field-label" htmlFor="leaderName">
                  Team Leader Name *
                </label>
                <input
                  id="leaderName"
                  name="leaderName"
                  className="input"
                  value={form.leaderName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="leaderEmail">
                  Leader Email *
                </label>
                <input
                  id="leaderEmail"
                  name="leaderEmail"
                  type="email"
                  className="input"
                  value={form.leaderEmail}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="leaderPhone">
                  WhatsApp / Phone *
                </label>
                <input
                  id="leaderPhone"
                  name="leaderPhone"
                  className="input"
                  value={form.leaderPhone}
                  onChange={handleChange}
                  required
                  placeholder="+923001234567"
                />
              </div>
            </div>

            <div className="grid-3">
              <div className="field-group">
                <label className="field-label" htmlFor="institution">
                  University / Institution *
                </label>
                <input
                  id="institution"
                  name="institution"
                  className="input"
                  value={form.institution}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="teamSize">
                  Team Size (1–4)
                </label>
                <select
                  id="teamSize"
                  name="teamSize"
                  className="select"
                  value={form.teamSize}
                  onChange={handleChange}
                >
                  <option value={1}>1 (Solo)</option>
                  <option value={2}>2 Members</option>
                  <option value={3}>3 Members</option>
                  <option value={4}>4 Members</option>
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="problemTrack">
                  Problem Track
                </label>
                <select
                  id="problemTrack"
                  name="problemTrack"
                  className="select"
                  value={form.problemTrack}
                  onChange={handleChange}
                >
                  <option value="Karachi Local Impact">
                    Karachi Local Impact
                  </option>
                  <option value="Global Innovation">Global Innovation</option>
                  <option value="Open Track">Open Track</option>
                </select>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="members">
                Other Team Members (optional)
              </label>
              <input
                id="members"
                name="members"
                className="input"
                value={form.members}
                onChange={handleChange}
                placeholder="Comma-separated names (up to 3 additional members)"
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="summary">
                Project Summary (min 20 chars) *
              </label>
              <textarea
                id="summary"
                name="summary"
                className="textarea"
                value={form.summary}
                onChange={handleChange}
                required
                placeholder="Briefly describe the problem solved, core features, and how AI orchestration was used."
              />
            </div>

            <hr className="gold-divider" />

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label" htmlFor="deployedUrl">
                  Deployed Website URL *
                </label>
                <input
                  id="deployedUrl"
                  name="deployedUrl"
                  type="url"
                  className="input mono"
                  value={form.deployedUrl}
                  onChange={handleChange}
                  required
                  placeholder="https://your-app.vercel.app"
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="repoUrl">
                  Git Repository URL *
                </label>
                <input
                  id="repoUrl"
                  name="repoUrl"
                  type="url"
                  className="input mono"
                  value={form.repoUrl}
                  onChange={handleChange}
                  required
                  placeholder="https://github.com/username/repo"
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="appLink">
                App / Demo Video Link (optional)
              </label>
              <input
                id="appLink"
                name="appLink"
                type="url"
                className="input mono"
                value={form.appLink}
                onChange={handleChange}
                placeholder="https://loom.com/share/... or Google Drive link"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || isClosed}
              style={{ marginTop: "0.5rem" }}
            >
              {submitting
                ? "Submitting..."
                : isClosed
                  ? "Submissions Locked"
                  : "Submit Project Links"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}