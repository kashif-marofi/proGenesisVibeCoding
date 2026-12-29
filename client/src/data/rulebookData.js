export const EVENT_META = {
  eventName: "PRO GENESIS",
  tagline: "CODE. BUILD. COMPETE.",
  moduleName: "Vibe Coding Module",
  dates: "16–17 January 2027",
  venue: "CEGA, NED University, Karachi",
  deadlineLabel: "12 Jan 2027, 11:59:59 PM PKT",
  deadlineIsoUtc: "2027-01-12T18:59:59.000Z",
  shortlistAnnouncement: "15 January 2027",
  shortlistPercent: 20,
  maxFinalists: 12,
};

export const CORE_RULES = [
  {
    number: "01",
    title: "Solve a Real Problem",
    description:
      "Build a working web or mobile application addressing a genuine Karachi local issue, global challenge, or open-track innovation problem.",
  },
  {
    number: "02",
    title: "Links-Only Submission Policy",
    description:
      "Submit a live deployed website URL, a public/accessible Git repository URL, and an optional app/demo link (e.g., Loom or Drive). No heavy binary uploads.",
  },
  {
    number: "03",
    title: "Ship Before the Cutoff",
    description:
      "All entries are timestamped on the server in UTC and locked on 12 Jan 2027 at 11:59:59 PM PKT. Late submissions are rejected automatically.",
  },
];

export const TIMELINE_STEPS = [
  {
    phase: "Phase 01",
    title: "Rulebook & Problem Release",
    date: "Early Jan 2027",
    details: "Teams review core specs, judging rubric, and problem tracks.",
  },
  {
    phase: "Phase 02",
    title: "1-Week Build Sprint",
    date: "Ends 12 Jan 2027 (11:59 PM PKT)",
    details:
      "Design, orchestrate AI workflows, build, deploy, and push clean code.",
  },
  {
    phase: "Phase 03",
    title: "Screening & Quota Selection",
    date: "13–14 Jan 2027",
    details:
      "Judges score valid entries (0–100) and apply tie-breakers to lock the top 20% (max 12).",
  },
  {
    phase: "Phase 04",
    title: "Shortlist Announcement",
    date: "15 Jan 2027",
    details:
      "Finalists announced for the onsite finals block at CEGA, NED University.",
  },
  {
    phase: "Phase 05",
    title: "Onsite Finals & Live Boss Battle",
    date: "16–17 Jan 2027",
    details:
      "180-minute onsite block featuring live demos, Vibe Pivot challenge, and prize ceremony.",
  },
];

export const QUOTA_TABLE = [
  { teams: "30", quota: "6", finalists: "6" },
  { teams: "40", quota: "8", finalists: "8" },
  { teams: "50", quota: "10", finalists: "10" },
  { teams: "60", quota: "12", finalists: "12" },
  { teams: "61+", quota: "12.2+", finalists: "12 (capped)" },
];

export const TIE_BREAKER_ORDER = [
  "Live Boss Battle (Vibe Pivot)",
  "Functionality & Working Deployment",
  "AI Orchestration Quality",
  "Judge Panel Decision / Earlier UTC Timestamp",
];

export const ONSITE_BLOCK_SCHEDULE = [
  {
    time: "0:00 – 0:15",
    segment: "Briefing + tech check + Pivot reveal",
    duration: "15 min",
  },
  {
    time: "0:15 – 0:51",
    segment: "Demo Round (12 × 3 min: 2 min demo + 1 min switch)",
    duration: "36 min",
  },
  { time: "0:51 – 0:55", segment: "Pivot setup + rules", duration: "4 min" },
  {
    time: "0:55 – 1:40",
    segment: "Live Boss Battle (Vibe Pivot)",
    duration: "45 min",
  },
  {
    time: "1:40 – 2:10",
    segment: "Re-demo Round (12 × 2.5 min: 1.5 min demo + 1 min switch)",
    duration: "30 min",
  },
  { time: "2:10 – 2:40", segment: "Judges deliberation", duration: "30 min" },
  {
    time: "2:40 – 3:00",
    segment: "Buffer + results handover",
    duration: "20 min",
  },
];
