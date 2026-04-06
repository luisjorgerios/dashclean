import { useState, useEffect, useCallback } from "react";

// ═══════════════════════════════════════════
// AUSTIN TX CLEANING BUSINESS COMMAND CENTER
// PR-Based | Shabbat-Observant | Drop-Service
// ═══════════════════════════════════════════

const STORAGE_KEY = "atx-clean-cmd-v3";

const DEFAULT_STATE = {
  tasks: {},
  revenue: { month1: 0, month2: 0, month3: 0, month4: 0, month5: 0, month6: 0 },
  clients: 0,
  cleaners: 0,
  recurringClients: 0,
  reviews: 0,
  notes: "",
  currentWeek: 1,
};

// ── ALL TASKS ORGANIZED BY PHASE ──
const PHASES = [
  {
    id: "w1", title: "WEEK 1 — FOUNDATION", subtitle: "Sun Apr 6 – Fri Apr 11", color: "#00ff88",
    tasks: [
      { id: "w1_1", text: "Choose business name + check Instagram/domain availability", day: "SUN", priority: "high" },
      { id: "w1_2", text: "Buy domain (~$12)", day: "SUN", priority: "high" },
      { id: "w1_3", text: "Set up OpenPhone with 512 area code ($15/mo)", day: "SUN", priority: "high" },
      { id: "w1_4", text: "Create dedicated business Gmail", day: "SUN", priority: "high" },
      { id: "w1_5", text: "Set up Instagram business page (Canva logo, bio, link)", day: "SUN", priority: "med" },
      { id: "w1_6", text: "Set up Facebook business page", day: "SUN", priority: "med" },
      { id: "w1_7", text: "Create Lead Tracker spreadsheet (Google Sheets)", day: "SUN", priority: "high" },
      { id: "w1_8", text: "Build free website (Carrd.co or Google Sites) with booking CTA", day: "MON", priority: "high" },
      { id: "w1_9", text: "Set up Google Business Profile — category: House Cleaning Service", day: "MON", priority: "high" },
      { id: "w1_10", text: "Create Standard Cleaning Checklist (Google Doc)", day: "TUE", priority: "high" },
      { id: "w1_11", text: "Create Deep Cleaning Checklist", day: "TUE", priority: "high" },
      { id: "w1_12", text: "Create Airbnb Turnover Checklist", day: "TUE", priority: "high" },
      { id: "w1_13", text: "Create internal pricing sheet (DO NOT publish exact prices)", day: "TUE", priority: "high" },
      { id: "w1_14", text: "Write independent contractor agreement (use eForms template)", day: "TUE", priority: "high" },
      { id: "w1_15", text: "Post cleaner recruitment ads — Craigslist Austin, Facebook groups, Indeed", day: "WED", priority: "high" },
      { id: "w1_16", text: "Outbound: Search Craigslist Services for solo cleaners (page 3-5)", day: "WED", priority: "high" },
      { id: "w1_17", text: "Outbound: Search Thumbtack/Yelp page 5+ for small operators", day: "WED", priority: "med" },
      { id: "w1_18", text: "Phone screen interested cleaners (4 qualification questions)", day: "THU", priority: "high" },
      { id: "w1_19", text: "TEXT YOUR AIRBNB FRIENDS — offer first turnover at cost", day: "THU", priority: "critical" },
      { id: "w1_20", text: "Follow up with all cleaner leads", day: "FRI", priority: "high" },
      { id: "w1_21", text: "Follow up with Airbnb friends who didn't respond", day: "FRI", priority: "high" },
      { id: "w1_22", text: "Shabbat — REST", day: "FRI-SAT", priority: "rest" },
    ]
  },
  {
    id: "w2", title: "WEEK 2 — FIRST CLEANERS + FIRST CLIENTS", subtitle: "Sun Apr 13 – Fri Apr 18", color: "#22aaff",
    tasks: [
      { id: "w2_1", text: "Onboard first 1-2 cleaners (contract, checklist review, expectations)", day: "SUN", priority: "high" },
      { id: "w2_2", text: "Set up Zoom interview for top cleaner candidates (48hr rule)", day: "SUN", priority: "high" },
      { id: "w2_3", text: "Set up cleaner payment system (Zelle or bank transfer)", day: "SUN", priority: "high" },
      { id: "w2_4", text: "Create 5 social media posts for the week (schedule them)", day: "SUN", priority: "med" },
      { id: "w2_5", text: "Schedule first Airbnb turnover cleaning THIS WEEK", day: "MON", priority: "critical" },
      { id: "w2_6", text: "Continue cleaner recruitment — post new ads", day: "MON", priority: "high" },
      { id: "w2_7", text: "Monitor first job: cleaner arrival text, completion text, photos", day: "WED", priority: "critical" },
      { id: "w2_8", text: "Post-clean follow-up: text client within 2 hours", day: "WED", priority: "high" },
      { id: "w2_9", text: "Request Google review ON THE PHONE (Neel's method)", day: "WED", priority: "high" },
      { id: "w2_10", text: "TEST CLEAN STEAL CHECK: have client ask cleaner how to rebook", day: "WED", priority: "high" },
      { id: "w2_11", text: "Post real before/after photos on social media", day: "THU", priority: "med" },
      { id: "w2_12", text: "Ask first happy client for referrals (offer 10% off per referral)", day: "THU", priority: "high" },
      { id: "w2_13", text: "Ask Airbnb friends if they know OTHER hosts who need cleaning", day: "THU", priority: "high" },
      { id: "w2_14", text: "Week 2 review: cleaners active? jobs completed? issues?", day: "FRI", priority: "high" },
      { id: "w2_15", text: "Shabbat — REST", day: "FRI-SAT", priority: "rest" },
    ]
  },
  {
    id: "w3", title: "WEEK 3 — REVENUE PUSH", subtitle: "Sun Apr 20 – Fri Apr 25", color: "#ffaa22",
    tasks: [
      { id: "w3_1", text: "Join Austin Airbnb/STR Facebook groups (post genuinely, not spammy)", day: "SUN", priority: "high" },
      { id: "w3_2", text: "Get general liability insurance quote (Next Insurance / Thimble)", day: "SUN", priority: "critical" },
      { id: "w3_3", text: "Apply for insurance — GET COVERED before taking more clients", day: "SUN", priority: "critical" },
      { id: "w3_4", text: "Review pricing: are you competitive? Adjust per Neel's formula (2x cleaner cost)", day: "SUN", priority: "high" },
      { id: "w3_5", text: "Respond to all Facebook group DMs and leads", day: "MON", priority: "high" },
      { id: "w3_6", text: "Reach out to 3 Austin property management companies", day: "MON", priority: "high" },
      { id: "w3_7", text: "Outbound: Contact 5 real estate agents on Instagram about move-out cleans", day: "TUE", priority: "med" },
      { id: "w3_8", text: "Post before/after content on social media (3-5x this week)", day: "TUE", priority: "med" },
      { id: "w3_9", text: "If 5+ Google reviews: Apply for Google Local Service Ads", day: "WED", priority: "high" },
      { id: "w3_10", text: "GOAL CHECK: 3-5 completed jobs, 1-2 Google reviews, 2-3 active cleaners", day: "THU", priority: "high" },
      { id: "w3_11", text: "Continue cleaner recruitment (never stop — ABC Always Be Recruiting)", day: "THU", priority: "high" },
      { id: "w3_12", text: "Week 3 revenue check + lead tracker update", day: "FRI", priority: "high" },
      { id: "w3_13", text: "Shabbat — REST", day: "FRI-SAT", priority: "rest" },
    ]
  },
  {
    id: "w4", title: "WEEK 4 — SYSTEMATIZE + SCALE", subtitle: "Sun Apr 27 – Fri May 2", color: "#ff6b6b",
    tasks: [
      { id: "w4_1", text: "Write SOP: How to respond to a new lead (script + 5-min rule)", day: "SUN", priority: "high" },
      { id: "w4_2", text: "Write SOP: How to quote a job (pricing sheet + questions)", day: "SUN", priority: "high" },
      { id: "w4_3", text: "Write SOP: How to book a job (calendar, assign cleaner, confirm)", day: "SUN", priority: "high" },
      { id: "w4_4", text: "Write SOP: Post-clean follow-up (2hr text, review request)", day: "SUN", priority: "high" },
      { id: "w4_5", text: "Write SOP: Complaint handling (acknowledge → re-clean → never refund)", day: "SUN", priority: "high" },
      { id: "w4_6", text: "Write SOP: Cleaner onboarding (agreement, background check, test clean)", day: "SUN", priority: "high" },
      { id: "w4_7", text: "Evaluate: Ready for VA? Can revenue cover $400-500/mo?", day: "MON", priority: "med" },
      { id: "w4_8", text: "Reach out to 3 more property management companies", day: "MON", priority: "high" },
      { id: "w4_9", text: "Month 1 financial review: revenue, payouts, costs, net profit", day: "TUE", priority: "critical" },
      { id: "w4_10", text: "Set Month 2 goals based on data", day: "TUE", priority: "high" },
      { id: "w4_11", text: "Post content + engage in Facebook groups", day: "WED", priority: "med" },
      { id: "w4_12", text: "Decide: Upgrade to Booking Koala? ($27/mo) GoHighLevel? ($97/mo)", day: "THU", priority: "med" },
      { id: "w4_13", text: "Decide: Start Google LSA ads? (need 5 reviews first)", day: "THU", priority: "med" },
      { id: "w4_14", text: "Send thank-you to all Month 1 clients", day: "FRI", priority: "med" },
      { id: "w4_15", text: "Check in with all cleaners: feedback, happiness, any issues?", day: "FRI", priority: "high" },
      { id: "w4_16", text: "CELEBRATE — You built a business in 30 days 🎉", day: "FRI", priority: "rest" },
      { id: "w4_17", text: "Shabbat — REST", day: "FRI-SAT", priority: "rest" },
    ]
  },
  {
    id: "m2", title: "MONTH 2 — SYSTEMS + GROWTH", subtitle: "Target: $5,000/mo revenue", color: "#bb66ff",
    tasks: [
      { id: "m2_1", text: "Upsell satisfied one-time clients to recurring biweekly service", day: "ONGOING", priority: "critical" },
      { id: "m2_2", text: "Onboard 2-3 more reliable cleaners", day: "ONGOING", priority: "high" },
      { id: "m2_3", text: "Implement quality control: review photos from every job", day: "ONGOING", priority: "high" },
      { id: "m2_4", text: "Set up automated 30-day remarket texts to past one-time clients", day: "WEEK 5", priority: "high" },
      { id: "m2_5", text: "Launch Google LSA ads (if 5+ reviews achieved)", day: "WEEK 5", priority: "high" },
      { id: "m2_6", text: "Pick ONE additional paid platform (Thumbtack or Yelp)", day: "WEEK 6", priority: "med" },
      { id: "m2_7", text: "Track cost per lead and close rate per platform", day: "ONGOING", priority: "high" },
      { id: "m2_8", text: "Hire VA if revenue covers it ($400-500/mo)", day: "WEEK 7", priority: "med" },
      { id: "m2_9", text: "Build referral bonus system for cleaners ($200 per qualified referral)", day: "WEEK 6", priority: "med" },
      { id: "m2_10", text: "Month 2 financial review + set Month 3 goals", day: "WEEK 8", priority: "critical" },
    ]
  },
  {
    id: "m3", title: "MONTH 3 — DELEGATE + ACCELERATE", subtitle: "Target: $7,500/mo revenue, 25 clients", color: "#ff88cc",
    tasks: [
      { id: "m3_1", text: "VA handles: lead follow-up, scheduling, customer service", day: "ONGOING", priority: "high" },
      { id: "m3_2", text: "You focus ONLY on: marketing strategy, sales closing, hiring", day: "ONGOING", priority: "critical" },
      { id: "m3_3", text: "Never touch a mop (if you ever did, stop NOW)", day: "ONGOING", priority: "critical" },
      { id: "m3_4", text: "Automate sales + customer service through CRM", day: "WEEK 10", priority: "med" },
      { id: "m3_5", text: "Increase marketing budget based on ROI data from Month 2", day: "WEEK 9", priority: "high" },
      { id: "m3_6", text: "Add strategic partnerships: real estate agents, moving companies", day: "WEEK 10", priority: "high" },
      { id: "m3_7", text: "Monthly cleaner check-in: performance feedback, happiness check", day: "WEEK 12", priority: "high" },
      { id: "m3_8", text: "Month 3 financial review", day: "WEEK 12", priority: "critical" },
    ]
  },
  {
    id: "m4", title: "MONTH 4 — HIT $10K", subtitle: "Target: $10,000/mo revenue, 40+ clients", color: "#00ddcc",
    tasks: [
      { id: "m4_1", text: "Continue hiring cleaners (target: 5-7 active)", day: "ONGOING", priority: "high" },
      { id: "m4_2", text: "Implement full automation: scheduling, communication, payments", day: "WEEK 14", priority: "high" },
      { id: "m4_3", text: "Leverage CRM for max sales + hiring efficiency", day: "ONGOING", priority: "med" },
      { id: "m4_4", text: "Focus entirely on business development (high-leverage only)", day: "ONGOING", priority: "critical" },
      { id: "m4_5", text: "Consider forming PR LLC (if consistent $5K+/mo)", day: "WEEK 15", priority: "med" },
      { id: "m4_6", text: "Register as foreign LLC in Texas (no franchise tax until $2.47M)", day: "WEEK 16", priority: "med" },
      { id: "m4_7", text: "Month 4 financial review — DID YOU HIT $10K?", day: "WEEK 16", priority: "critical" },
    ]
  },
];

const REFERENCE = {
  pricing: [
    { service: "Standard (2BR/2BA)", client: "$150-180", cleaner: "$85-105", profit: "$45-95" },
    { service: "Standard (3BR/2BA)", client: "$180-230", cleaner: "$105-135", profit: "$75-95" },
    { service: "Deep Clean", client: "$280-400", cleaner: "$165-240", profit: "$115-160" },
    { service: "Move-Out", client: "$300-450", cleaner: "$180-270", profit: "$120-180" },
    { service: "Airbnb Turn (1BR)", client: "$90-110", cleaner: "$55-65", profit: "$35-45" },
    { service: "Airbnb Turn (2BR)", client: "$120-150", cleaner: "$72-90", profit: "$48-60" },
    { service: "Airbnb Turn (3BR)", client: "$160-200", cleaner: "$96-120", profit: "$64-80" },
  ],
  kpis: [
    { metric: "Cost Per Hire", target: "Under $250", note: "Or offer cleaners $200 referral bonus instead" },
    { metric: "Cost Per Lead", target: "$25-75 blended", note: "Track per platform separately" },
    { metric: "Close Rate", target: "33-45% blended", note: "Above 50% = killing it" },
    { metric: "Recurring Conversion", target: "1 in 4 calls minimum", note: "Offline leads convert higher" },
    { metric: "Labor Cost %", target: "Under 50% of revenue", note: "Neel's golden rule" },
    { metric: "Customer LTV", target: "8-12 months retention", note: "Below 8 = quality issues" },
    { metric: "Reviews", target: "5 ASAP → 20+ for 3-pack", note: "Ask after EVERY clean" },
    { metric: "Speed to Lead", target: "Under 5 minutes", note: "Google tracks this for LSA ranking" },
  ],
  scripts: {
    priceObjection: `"The difference between us at $X and $Y is reliability, quality, and peace of mind. We're fully insured — if something breaks, it's covered. Our cleaners are background checked. You can trust them in your home. We guarantee our work — if you're not happy, we come back and fix it for free. You can call me directly. Most clients tell us that extra $30 is worth never having to worry."`,
    airbnbOutreach: `"Hey! I just started a cleaning service focused on Airbnb turnovers in Austin. I know you deal with the turnover headache — I want to take that off your plate completely. Can I do your next turnover at cost just to show you the quality? After that, [regular rate]. No contract, cancel anytime."`,
    realtorOutreach: `"Hey, I run a professional cleaning business in the Austin area. I work with several agents and property managers to provide move-out/turnover cleanings. I noticed you're active in [neighborhood]. Can I send you some information about our services?"`,
    cleanerRecruitment: `"Hi! I run a cleaning service in Austin and I'm looking for experienced independent cleaners who want more jobs without doing any marketing. You bring your own supplies, set your own schedule. I handle all clients, booking, and payments. Interested?"`,
    reviewRequest: `"Hi [name]! Your cleaning was completed today. How did everything look? We want to make sure you're 100% happy. If you loved the service, would you mind leaving us a quick Google review? [LINK] It really helps small businesses like ours!"`,
  },
  growthPhases: [
    { phase: "THE GRIND", range: "$0-10K/mo", desc: "Experimentation. Hustle. Testing what works. Get out ASAP." },
    { phase: "NO MAN'S LAND", range: "$10-30K/mo", desc: "DANGER ZONE. Most die here. Thin margins. Fix: spend MORE on marketing." },
    { phase: "FREEDOM", range: "$30-50K/mo", desc: "Real money. Can take trips. Don't flip automation switch yet." },
    { phase: "GROWTH", range: "$50-100K/mo", desc: "Compounding. SEO hits. Reviews stack. Double in a year." },
  ],
};

const allTaskIds = PHASES.flatMap(p => p.tasks.map(t => t.id));

export default function CommandCenter() {
  const [state, setState] = useState(DEFAULT_STATE);
  const [activeTab, setActiveTab] = useState("checklist");
  const [activePhase, setActivePhase] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [showScript, setShowScript] = useState(null);

  // Load from storage
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(STORAGE_KEY);
        if (res && res.value) {
          setState(prev => ({ ...prev, ...JSON.parse(res.value) }));
        }
      } catch (e) { /* first load, no data yet */ }
      setLoaded(true);
    })();
  }, []);

  // Save to storage
  const save = useCallback(async (newState) => {
    setState(newState);
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify(newState));
    } catch (e) { console.error("Save failed:", e); }
  }, []);

  const toggleTask = (taskId) => {
    const newState = { ...state, tasks: { ...state.tasks, [taskId]: !state.tasks[taskId] } };
    save(newState);
  };

  const updateField = (field, value) => {
    const newState = { ...state, [field]: value };
    save(newState);
  };

  const completedCount = allTaskIds.filter(id => state.tasks[id]).length;
  const totalCount = allTaskIds.length;
  const overallProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const phaseProgress = (phase) => {
    const ids = phase.tasks.filter(t => t.priority !== "rest").map(t => t.id);
    const done = ids.filter(id => state.tasks[id]).length;
    return ids.length > 0 ? Math.round((done / ids.length) * 100) : 0;
  };

  // Revenue goal meter
  const totalRevenue = Object.values(state.revenue).reduce((a, b) => a + Number(b), 0);
  const revenueGoal = 10000;
  const revenuePercent = Math.min(100, Math.round((state.revenue.month4 || 0) / revenueGoal * 100));

  const tabs = [
    { id: "checklist", label: "📋 CHECKLIST" },
    { id: "metrics", label: "📊 METRICS" },
    { id: "pricing", label: "💰 PRICING" },
    { id: "scripts", label: "💬 SCRIPTS" },
    { id: "kpis", label: "🎯 KPIs" },
    { id: "phases", label: "🏔️ PHASES" },
    { id: "notes", label: "📝 NOTES" },
  ];

  if (!loaded) return <div style={{ background: "#0a0e17", color: "#00ff88", height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "monospace" }}>Loading Command Center...</div>;

  const priorityColors = { critical: "#ff3366", high: "#ffaa22", med: "#22aaff", rest: "#335544" };

  return (
    <div style={{ fontFamily: "'Courier New', 'Fira Code', monospace", background: "#0a0e17", color: "#c8d6e5", minHeight: "100vh" }}>
      {/* HEADER */}
      <div style={{ background: "linear-gradient(135deg, #0a1a0f, #0a0e17)", borderBottom: "2px solid #00ff88", padding: "16px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div>
            <h1 style={{ fontSize: 16, fontWeight: 700, color: "#00ff88", margin: 0, letterSpacing: 3, textTransform: "uppercase" }}>
              ▓▓ ATX CLEAN — COMMAND CENTER
            </h1>
            <p style={{ fontSize: 10, color: "#3a5a4a", margin: "4px 0 0", letterSpacing: 1 }}>
              AUSTIN TX | PR-BASED | DROP-SERVICE | SHABBAT-OBSERVANT
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: overallProgress >= 100 ? "#00ff88" : "#ffaa22" }}>{overallProgress}%</div>
            <div style={{ fontSize: 9, color: "#5a7a6a", textTransform: "uppercase", letterSpacing: 1 }}>MISSION PROGRESS</div>
          </div>
        </div>
        {/* Progress bar */}
        <div style={{ marginTop: 12, height: 6, background: "#141b2a", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${overallProgress}%`, background: "linear-gradient(90deg, #003322, #00ff88)", borderRadius: 3, transition: "width 0.5s ease" }} />
        </div>
        {/* Quick stats */}
        <div style={{ display: "flex", gap: 16, marginTop: 12, flexWrap: "wrap" }}>
          {[
            ["Tasks Done", `${completedCount}/${totalCount}`],
            ["Clients", state.clients],
            ["Cleaners", state.cleaners],
            ["Recurring", state.recurringClients],
            ["Reviews", state.reviews],
          ].map(([label, val], i) => (
            <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: "#00ff88" }}>{val}</span>
              <span style={{ fontSize: 9, color: "#5a7a6a", textTransform: "uppercase" }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* TABS */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 2, padding: "8px 12px", background: "#0d1220", borderBottom: "1px solid #1a2535" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
            padding: "6px 10px", fontSize: 10, fontWeight: activeTab === t.id ? 700 : 400,
            background: activeTab === t.id ? "#00ff88" : "transparent",
            color: activeTab === t.id ? "#0a0e17" : "#5a7a6a",
            border: "none", borderRadius: 3, cursor: "pointer", fontFamily: "inherit", letterSpacing: 0.5,
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ padding: "16px 20px", maxWidth: 800, margin: "0 auto" }}>

        {/* ════════ CHECKLIST TAB ════════ */}
        {activeTab === "checklist" && (
          <div>
            <div style={{ display: "flex", gap: 4, marginBottom: 16, flexWrap: "wrap" }}>
              {PHASES.map((p, i) => (
                <button key={p.id} onClick={() => setActivePhase(i)} style={{
                  padding: "6px 10px", fontSize: 9, fontWeight: activePhase === i ? 700 : 400,
                  background: activePhase === i ? p.color : "#141b2a",
                  color: activePhase === i ? "#0a0e17" : "#5a7a6a",
                  border: `1px solid ${activePhase === i ? p.color : "#1e2a3a"}`,
                  borderRadius: 3, cursor: "pointer", fontFamily: "inherit",
                }}>
                  {phaseProgress(p)}% {p.id.toUpperCase()}
                </button>
              ))}
            </div>
            <div style={{ borderLeft: `3px solid ${PHASES[activePhase].color}`, paddingLeft: 16 }}>
              <h2 style={{ fontSize: 14, color: PHASES[activePhase].color, margin: "0 0 4px" }}>{PHASES[activePhase].title}</h2>
              <p style={{ fontSize: 10, color: "#5a7a6a", margin: "0 0 16px" }}>{PHASES[activePhase].subtitle}</p>
              {PHASES[activePhase].tasks.map(task => (
                <div key={task.id} onClick={() => task.priority !== "rest" && toggleTask(task.id)}
                  style={{
                    display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 10px", marginBottom: 3,
                    background: state.tasks[task.id] ? "#0a1a10" : "#111822",
                    borderRadius: 4, cursor: task.priority !== "rest" ? "pointer" : "default",
                    opacity: state.tasks[task.id] ? 0.5 : 1, transition: "all 0.2s",
                    borderLeft: `3px solid ${priorityColors[task.priority] || "#335544"}`,
                  }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 3, flexShrink: 0, marginTop: 1,
                    border: `2px solid ${state.tasks[task.id] ? "#00ff88" : "#2a3a4a"}`,
                    background: state.tasks[task.id] ? "#00ff88" : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, color: "#0a0e17", fontWeight: 700,
                  }}>{state.tasks[task.id] ? "✓" : ""}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: state.tasks[task.id] ? "#3a5a4a" : "#c8d6e5", textDecoration: state.tasks[task.id] ? "line-through" : "none", lineHeight: 1.4 }}>
                      {task.text}
                    </div>
                    <div style={{ fontSize: 9, color: "#3a5a4a", marginTop: 2 }}>{task.day}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════════ METRICS TAB ════════ */}
        {activeTab === "metrics" && (
          <div>
            <h2 style={{ fontSize: 14, color: "#00ff88", margin: "0 0 16px" }}>BUSINESS METRICS — UPDATE AS YOU GO</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                ["clients", "Total Clients", state.clients],
                ["cleaners", "Active Cleaners", state.cleaners],
                ["recurringClients", "Recurring Clients", state.recurringClients],
                ["reviews", "Google Reviews", state.reviews],
              ].map(([field, label, val]) => (
                <div key={field} style={{ background: "#141b2a", padding: 14, borderRadius: 6, borderTop: "2px solid #00ff88" }}>
                  <div style={{ fontSize: 9, color: "#5a7a6a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{label}</div>
                  <input type="number" value={val} onChange={e => updateField(field, parseInt(e.target.value) || 0)}
                    style={{ width: "100%", background: "#0a0e17", border: "1px solid #1e2a3a", color: "#00ff88", fontSize: 22, fontWeight: 700, padding: "6px 10px", borderRadius: 4, fontFamily: "inherit", outline: "none" }} />
                </div>
              ))}
            </div>
            <h3 style={{ fontSize: 12, color: "#ffaa22", margin: "24px 0 12px" }}>MONTHLY REVENUE TRACKER</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[1,2,3,4,5,6].map(m => (
                <div key={m} style={{ background: "#141b2a", padding: 10, borderRadius: 6 }}>
                  <div style={{ fontSize: 9, color: "#5a7a6a", marginBottom: 6 }}>MONTH {m}</div>
                  <input type="number" placeholder="$0" value={state.revenue[`month${m}`] || ""}
                    onChange={e => { const r = { ...state.revenue, [`month${m}`]: parseInt(e.target.value) || 0 }; save({ ...state, revenue: r }); }}
                    style={{ width: "100%", background: "#0a0e17", border: "1px solid #1e2a3a", color: "#00ff88", fontSize: 16, fontWeight: 700, padding: "4px 8px", borderRadius: 4, fontFamily: "inherit", outline: "none" }} />
                </div>
              ))}
            </div>
            {/* Goal meter */}
            <div style={{ marginTop: 20, padding: 16, background: "#141b2a", borderRadius: 6, border: "1px solid #1e2a3a" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 11, color: "#ffaa22", fontWeight: 700 }}>GOAL: $10,000/mo by Month 4</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: revenuePercent >= 100 ? "#00ff88" : "#ffaa22" }}>{revenuePercent}%</span>
              </div>
              <div style={{ height: 12, background: "#0a0e17", borderRadius: 6, overflow: "hidden" }}>
                <div style={{
                  height: "100%", width: `${revenuePercent}%`, borderRadius: 6, transition: "width 0.5s",
                  background: revenuePercent >= 100 ? "linear-gradient(90deg, #003322, #00ff88)" : revenuePercent >= 50 ? "linear-gradient(90deg, #332200, #ffaa22)" : "linear-gradient(90deg, #330011, #ff3366)",
                }} />
              </div>
            </div>
            {/* 21-client milestone */}
            <div style={{ marginTop: 12, padding: 16, background: "#0a1a10", borderRadius: 6, border: "1px solid #00ff88" }}>
              <div style={{ fontSize: 11, color: "#00ff88", fontWeight: 700 }}>🎯 21 RECURRING CLIENTS = $100K/YEAR</div>
              <div style={{ height: 8, background: "#0a0e17", borderRadius: 4, overflow: "hidden", marginTop: 8 }}>
                <div style={{ height: "100%", width: `${Math.min(100, (state.recurringClients / 21) * 100)}%`, background: "#00ff88", borderRadius: 4 }} />
              </div>
              <div style={{ fontSize: 10, color: "#3a5a4a", marginTop: 4 }}>{state.recurringClients}/21 recurring clients locked in</div>
            </div>
          </div>
        )}

        {/* ════════ PRICING TAB ════════ */}
        {activeTab === "pricing" && (
          <div>
            <h2 style={{ fontSize: 14, color: "#00ff88", margin: "0 0 4px" }}>AUSTIN TX PRICING MATRIX</h2>
            <p style={{ fontSize: 10, color: "#5a7a6a", margin: "0 0 16px" }}>Neel's Formula: Find cleaner cost → Double it → That's your price</p>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #00ff88" }}>
                  <th style={{ textAlign: "left", padding: "8px", color: "#00ff88" }}>Service</th>
                  <th style={{ textAlign: "right", padding: "8px", color: "#5a7a6a" }}>Client Pays</th>
                  <th style={{ textAlign: "right", padding: "8px", color: "#ff6b6b" }}>Cleaner Gets</th>
                  <th style={{ textAlign: "right", padding: "8px", color: "#00ff88" }}>YOUR PROFIT</th>
                </tr>
              </thead>
              <tbody>
                {REFERENCE.pricing.map((p, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #1e2a3a", background: i % 2 === 0 ? "#111822" : "transparent" }}>
                    <td style={{ padding: "8px", color: "#e0e8f0" }}>{p.service}</td>
                    <td style={{ padding: "8px", textAlign: "right" }}>{p.client}</td>
                    <td style={{ padding: "8px", textAlign: "right", color: "#ff6b6b" }}>{p.cleaner}</td>
                    <td style={{ padding: "8px", textAlign: "right", color: "#00ff88", fontWeight: 700 }}>{p.profit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ════════ SCRIPTS TAB ════════ */}
        {activeTab === "scripts" && (
          <div>
            <h2 style={{ fontSize: 14, color: "#00ff88", margin: "0 0 16px" }}>COPY-PASTE SCRIPTS</h2>
            {Object.entries(REFERENCE.scripts).map(([key, script]) => (
              <div key={key} style={{ marginBottom: 12 }}>
                <button onClick={() => setShowScript(showScript === key ? null : key)} style={{
                  width: "100%", textAlign: "left", padding: "10px 14px", background: "#141b2a",
                  border: "1px solid #1e2a3a", borderRadius: 4, color: "#ffaa22", fontSize: 11,
                  fontWeight: 700, cursor: "pointer", fontFamily: "inherit", letterSpacing: 0.5,
                  textTransform: "uppercase",
                }}>
                  {showScript === key ? "▼" : "▶"} {key.replace(/([A-Z])/g, ' $1').trim()}
                </button>
                {showScript === key && (
                  <div style={{ padding: "12px 14px", background: "#0a1a10", border: "1px solid #00ff88", borderTop: "none", borderRadius: "0 0 4px 4px", fontSize: 11, lineHeight: 1.7, color: "#c8d6e5", whiteSpace: "pre-wrap" }}>
                    {script}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ════════ KPIs TAB ════════ */}
        {activeTab === "kpis" && (
          <div>
            <h2 style={{ fontSize: 14, color: "#00ff88", margin: "0 0 16px" }}>TARGET KPIs — From Neel Parekh ($12M Operator)</h2>
            {REFERENCE.kpis.map((kpi, i) => (
              <div key={i} style={{ padding: "12px 14px", background: i % 2 === 0 ? "#111822" : "#141b2a", borderLeft: "3px solid #ffaa22", marginBottom: 3, borderRadius: "0 4px 4px 0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#e0e8f0" }}>{kpi.metric}</span>
                  <span style={{ fontSize: 12, color: "#00ff88", fontWeight: 700 }}>{kpi.target}</span>
                </div>
                <div style={{ fontSize: 10, color: "#5a7a6a", marginTop: 4 }}>{kpi.note}</div>
              </div>
            ))}
          </div>
        )}

        {/* ════════ PHASES TAB ════════ */}
        {activeTab === "phases" && (
          <div>
            <h2 style={{ fontSize: 14, color: "#00ff88", margin: "0 0 16px" }}>4 GROWTH PHASES — Know Where You Are</h2>
            {REFERENCE.growthPhases.map((gp, i) => {
              const monthlyRev = state.revenue[`month${Math.max(1, Object.keys(state.revenue).length)}`] || 0;
              const isActive = i === 0; // simplified — you can make this dynamic
              return (
                <div key={i} style={{
                  padding: "16px", marginBottom: 8, borderRadius: 6,
                  background: "#141b2a", borderLeft: `4px solid ${["#ff3366","#ffaa22","#22aaff","#00ff88"][i]}`,
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: ["#ff3366","#ffaa22","#22aaff","#00ff88"][i] }}>{gp.phase}</span>
                    <span style={{ fontSize: 11, color: "#5a7a6a" }}>{gp.range}</span>
                  </div>
                  <div style={{ fontSize: 11, color: "#c8d6e5", marginTop: 6, lineHeight: 1.6 }}>{gp.desc}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* ════════ NOTES TAB ════════ */}
        {activeTab === "notes" && (
          <div>
            <h2 style={{ fontSize: 14, color: "#00ff88", margin: "0 0 16px" }}>YOUR NOTES & IDEAS</h2>
            <textarea value={state.notes} onChange={e => updateField("notes", e.target.value)}
              placeholder="Write anything — cleaner contacts, client notes, ideas, problems to solve..."
              style={{
                width: "100%", minHeight: 300, background: "#111822", border: "1px solid #1e2a3a",
                color: "#c8d6e5", fontSize: 12, padding: 14, borderRadius: 6, fontFamily: "inherit",
                lineHeight: 1.7, outline: "none", resize: "vertical",
              }} />
            <div style={{ fontSize: 10, color: "#3a5a4a", marginTop: 6 }}>Auto-saved. Your notes persist between sessions.</div>
          </div>
        )}

        {/* ASK CLAUDE */}
        <div style={{ marginTop: 24, padding: 16, background: "#141b2a", borderRadius: 6, border: "1px dashed #22aaff" }}>
          <div style={{ fontSize: 11, color: "#22aaff", fontWeight: 700, marginBottom: 8 }}>💡 NEED HELP? ASK YOUR BUSINESS PARTNER</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {[
              "Write my cleaner recruitment Craigslist ad for Austin",
              "Help me quote a 3BR/2BA standard clean in Westlake",
              "Draft an email to an Austin property manager",
              "What should I do if my cleaner no-shows?",
              "Help me set up Google Business Profile",
            ].map((q, i) => (
              <button key={i} onClick={() => sendPrompt(q)} style={{
                padding: "6px 10px", fontSize: 10, background: "#0a1a2a", border: "1px solid #22aaff",
                color: "#22aaff", borderRadius: 3, cursor: "pointer", fontFamily: "inherit",
              }}>{q}</button>
            ))}
          </div>
        </div>

        {/* RESET */}
        <div style={{ marginTop: 16, textAlign: "center" }}>
          <button onClick={async () => { if (confirm("Reset ALL progress? This cannot be undone.")) { await window.storage.delete(STORAGE_KEY); setState(DEFAULT_STATE); }}}
            style={{ padding: "6px 14px", fontSize: 9, background: "transparent", border: "1px solid #331111", color: "#663333", borderRadius: 3, cursor: "pointer", fontFamily: "inherit" }}>
            RESET ALL DATA
          </button>
        </div>
      </div>
    </div>
  );
}
