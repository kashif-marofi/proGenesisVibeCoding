import { Link, useLocation } from "react-router-dom";
import { EVENT_META } from "../data/rulebookData";

export default function Navbar() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "rgba(9, 4, 18, 0.82)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderBottom: "1px solid rgba(192, 75, 255, 0.24)",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: "72px",
          gap: "1rem",
          flexWrap: "wrap",
          paddingTop: "0.65rem",
          paddingBottom: "0.65rem",
        }}
      >
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.65rem",
            color: "var(--text-primary)",
          }}
        >
          <span
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "10px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                "linear-gradient(135deg, var(--accent-violet), var(--accent-amethyst))",
              boxShadow: "var(--shadow-violet)",
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              fontSize: "0.95rem",
              color: "#fff",
            }}
          >
            VC
          </span>
          <div style={{ lineHeight: 1.15 }}>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                fontSize: "0.98rem",
                letterSpacing: "0.06em",
              }}
            >
              {EVENT_META.eventName}
            </div>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                color: "var(--accent-gold)",
                letterSpacing: "0.08em",
              }}
            >
              {EVENT_META.moduleName.toUpperCase()}
            </div>
          </div>
        </Link>

        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1.15rem",
            flexWrap: "wrap",
          }}
        >
          {isHome ? (
            <>
              <a
                href="#rulebook"
                style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}
              >
                Rulebook
              </a>
              <a
                href="#finals-block"
                style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}
              >
                Finals Block
              </a>
              <a
                href="#submit"
                style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}
              >
                Submit Project
              </a>
            </>
          ) : (
            <Link
              to="/"
              style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}
            >
              ← Public Portal
            </Link>
          )}

          <Link
            to="/evaluator"
            className={
              pathname === "/evaluator"
                ? "btn btn-primary btn-sm"
                : "btn btn-outline btn-sm"
            }
          >
            Evaluator Console
          </Link>
        </nav>
      </div>
    </header>
  );
}
