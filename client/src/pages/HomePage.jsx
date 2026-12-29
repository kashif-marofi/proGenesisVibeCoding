import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import RulebookSection from "../components/RulebookSection";
import SubmissionForm from "../components/SubmissionForm";
import { api } from "../services/api";
import { EVENT_META } from "../data/rulebookData";

export default function HomePage() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    api
      .getHealth()
      .then((data) => setHealth(data))
      .catch(() => setHealth(null));
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <HeroSection health={health} />
        <hr className="gold-divider container" />
        <RulebookSection />
        <hr className="gold-divider container" />
        <SubmissionForm health={health} />
      </main>
      <footer
        style={{
          padding: "2rem 0",
          borderTop: "1px solid rgba(192, 75, 255, 0.2)",
          textAlign: "center",
          color: "var(--text-muted)",
          fontSize: "0.85rem",
        }}
      >
        <div className="container">
          {EVENT_META.eventName} • {EVENT_META.moduleName} • {EVENT_META.venue}{" "}
          ({EVENT_META.dates})
        </div>
      </footer>
    </>
  );
}
