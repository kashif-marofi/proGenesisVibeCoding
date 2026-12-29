import { useCallback, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import EvaluatorTable from "../components/EvaluatorTable";
import {
  api,
  clearSession,
  getStoredJudge,
  getStoredToken,
  saveSession,
} from "../services/api";

export default function EvaluatorPage() {
  const [judge, setJudge] = useState(() => getStoredJudge());
  const [hasToken, setHasToken] = useState(() => Boolean(getStoredToken()));

  const [loginForm, setLoginForm] = useState({ identifier: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [submissions, setSubmissions] = useState([]);
  const [quota, setQuota] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    track: "",
    finalistOnly: false,
  });
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const loadData = useCallback(async () => {
    if (!getStoredToken()) return;
    try {
      const data = await api.listSubmissions({
        search: filters.search,
        track: filters.track,
        finalistOnly: filters.finalistOnly ? "true" : "",
      });
      setSubmissions(data.submissions || []);
      setQuota(data.quota || null);
      if (data.currentJudge) setJudge(data.currentJudge);
      setErrorMsg("");
    } catch (err) {
      if (err.status === 401) {
        clearSession();
        setHasToken(false);
        setJudge(null);
        setLoginError("Session expired. Please sign in again.");
      } else {
        setErrorMsg(err.message);
      }
    }
  }, [filters.search, filters.track, filters.finalistOnly]);

  // Initial load + 20-second sync polling
  useEffect(() => {
    if (!hasToken) return undefined;
    loadData();
    const timer = setInterval(loadData, 20000);
    return () => clearInterval(timer);
  }, [hasToken, loadData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await api.loginJudge(
        loginForm.identifier,
        loginForm.password,
      );
      saveSession(res.token, res.judge);
      setJudge(res.judge);
      setHasToken(true);
      setLoginForm({ identifier: "", password: "" });
    } catch (err) {
      setLoginError(err.message || "Login failed.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    setHasToken(false);
    setJudge(null);
    setSubmissions([]);
  };

  const handleSaveScore = async (id, payload) => {
    await api.scoreSubmission(id, payload);
    setStatusMsg("Evaluation saved and scores recomputed.");
    await loadData();
  };

  const handleToggleFinalist = async (id, nextVal) => {
    try {
      await api.updateSubmissionMeta(id, { isFinalist: nextVal });
      setStatusMsg(
        nextVal ? "Team flagged as finalist." : "Finalist flag removed.",
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleComputeShortlist = async () => {
    try {
      const res = await api.computeShortlist();
      setStatusMsg(
        `Shortlist computed: ${res.finalistCount} finalist(s) flagged from ${res.totalValidSubmissions} valid entries (${res.shortlistPercent}% quota, max ${res.maxFinalists}).`,
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDelete = async (id, teamName) => {
    if (
      !window.confirm(
        `Delete submission for "${teamName}"? This cannot be undone.`,
      )
    )
      return;
    try {
      await api.deleteSubmission(id);
      setStatusMsg(`Deleted submission for ${teamName}.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleExportCsv = async () => {
    try {
      await api.downloadShortlistCsv();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <>
      <Navbar />
      <main className="section">
        <div className="container">
          {!hasToken ? (
            <div
              className="glass-card"
              style={{
                maxWidth: "460px",
                margin: "2rem auto",
                padding: "2rem",
              }}
            >
              <div className="section-eyebrow">✦ Protected Console</div>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.65rem",
                  marginBottom: "0.5rem",
                }}
              >
                Evaluator Sign In
              </h1>
              <p className="field-hint" style={{ marginBottom: "1.25rem" }}>
                Sign in with your individual judge or Module Head account.
              </p>

              {loginError && (
                <div
                  className="alert alert-error"
                  style={{ marginBottom: "1rem" }}
                >
                  {loginError}
                </div>
              )}

              <form
                onSubmit={handleLogin}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <div className="field-group">
                  <label className="field-label">Username or Email</label>
                  <input
                    className="input"
                    required
                    value={loginForm.identifier}
                    onChange={(e) =>
                      setLoginForm((p) => ({
                        ...p,
                        identifier: e.target.value,
                      }))
                    }
                    placeholder="kashif_head"
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Password</label>
                  <input
                    type="password"
                    className="input"
                    required
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm((p) => ({ ...p, password: e.target.value }))
                    }
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loggingIn}
                >
                  {loggingIn ? "Signing in..." : "Sign In"}
                </button>
              </form>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.25rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "1rem",
                }}
              >
                <div>
                  <h1
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "1.8rem",
                    }}
                  >
                    Evaluator Dashboard
                  </h1>
                  <p className="field-hint">
                    Signed in as <strong>{judge?.name}</strong> ({judge?.role})
                    • Auto-syncing every 20s
                  </p>
                </div>

                <div
                  style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}
                >
                  {judge?.role === "head" && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleComputeShortlist}
                    >
                      Compute Top {quota?.shortlistPercent ?? 20}% Shortlist
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handleExportCsv}
                  >
                    Export 15 Jan CSV
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={loadData}
                  >
                    Refresh
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </div>

              {quota && (
                <div className="grid-3">
                  <div className="glass-card" style={{ padding: "1rem" }}>
                    <div className="field-hint">Valid Scored Submissions</div>
                    <div
                      className="mono"
                      style={{
                        fontSize: "1.35rem",
                        color: "var(--text-primary)",
                        fontWeight: 700,
                      }}
                    >
                      {quota.validEligibleCount}
                    </div>
                  </div>
                  <div className="glass-card" style={{ padding: "1rem" }}>
                    <div className="field-hint">
                      Finalist Quota ({quota.shortlistPercent}%, cap{" "}
                      {quota.maxFinalists})
                    </div>
                    <div
                      className="mono"
                      style={{
                        fontSize: "1.35rem",
                        color: "var(--accent-gold)",
                        fontWeight: 700,
                      }}
                    >
                      {quota.quotaCount}
                    </div>
                  </div>
                  <div className="glass-card" style={{ padding: "1rem" }}>
                    <div className="field-hint">Shortlist Announcement</div>
                    <div
                      className="mono"
                      style={{
                        fontSize: "1.15rem",
                        color: "var(--accent-magenta)",
                        fontWeight: 700,
                      }}
                    >
                      {quota.announcementDate}
                    </div>
                  </div>
                </div>
              )}

              {statusMsg && (
                <div className="alert alert-success">{statusMsg}</div>
              )}
              {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

              {/* Filters */}
              <div className="glass-card" style={{ padding: "1rem" }}>
                <div className="grid-3" style={{ alignItems: "center" }}>
                  <input
                    className="input"
                    placeholder="Search team, project, leader, university..."
                    value={filters.search}
                    onChange={(e) =>
                      setFilters((p) => ({ ...p, search: e.target.value }))
                    }
                  />
                  <select
                    className="select"
                    value={filters.track}
                    onChange={(e) =>
                      setFilters((p) => ({ ...p, track: e.target.value }))
                    }
                  >
                    <option value="">All Tracks</option>
                    <option value="Karachi Local Impact">
                      Karachi Local Impact
                    </option>
                    <option value="Global Innovation">Global Innovation</option>
                    <option value="Open Track">Open Track</option>
                  </select>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={filters.finalistOnly}
                      onChange={(e) =>
                        setFilters((p) => ({
                          ...p,
                          finalistOnly: e.target.checked,
                        }))
                      }
                    />
                    <span>Show Finalists Only</span>
                  </label>
                </div>
              </div>

              <EvaluatorTable
                submissions={submissions}
                currentJudge={judge}
                onSaveScore={handleSaveScore}
                onToggleFinalist={handleToggleFinalist}
                onDelete={handleDelete}
                allowManualOverride={Boolean(quota?.allowManualOverride)}
              />
            </div>
          )}
        </div>
      </main>
    </>
  );
}
