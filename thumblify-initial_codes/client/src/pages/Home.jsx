import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

/* ─── Inline animation styles injected once ─────────────────────────── */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,700;1,400&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  :root {
    --accent: #a855f7;
    --accent-dim: rgba(168,85,247,0.15);
    --accent-glow: rgba(168,85,247,0.35);
    --bg-base: #060412;
    --bg-surface: rgba(255,255,255,0.03);
    --bg-surface-hover: rgba(168,85,247,0.08);
    --border: rgba(255,255,255,0.07);
    --border-accent: rgba(168,85,247,0.4);
    --text-muted: rgba(255,255,255,0.45);
    --font-display: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }

  html { scroll-behavior: smooth; }

  body {
    background: var(--bg-base);
    font-family: var(--font-body);
    -webkit-font-smoothing: antialiased;
  }

  /* Entrance animations */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(32px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes scaleIn {
    from { opacity: 0; transform: scale(0.93); }
    to   { opacity: 1; transform: scale(1); }
  }
  @keyframes slideRight {
    from { opacity: 0; transform: translateX(-24px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  /* Continuous effects */
  @keyframes pulse-ring {
    0%,100% { box-shadow: 0 0 0 0 var(--accent-glow); }
    50%      { box-shadow: 0 0 0 10px transparent; }
  }
  @keyframes float {
    0%,100% { transform: translateY(0px); }
    50%      { transform: translateY(-10px); }
  }
  @keyframes shimmer {
    0%   { background-position: -200% center; }
    100% { background-position: 200% center; }
  }
  @keyframes glow-drift {
    0%,100% { opacity: 0.5; transform: scale(1) translate(0,0); }
    33%      { opacity: 0.8; transform: scale(1.1) translate(2%,2%); }
    66%      { opacity: 0.6; transform: scale(0.95) translate(-2%,1%); }
  }
  @keyframes star-spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes badge-pop {
    0%   { opacity: 0; transform: scale(0.7) translateY(8px); }
    70%  { transform: scale(1.05) translateY(-2px); }
    100% { opacity: 1; transform: scale(1) translateY(0); }
  }
  @keyframes border-glow {
    0%,100% { border-color: rgba(168,85,247,0.3); }
    50%      { border-color: rgba(168,85,247,0.7); }
  }
  @keyframes count-tick {
    from { transform: translateY(100%); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }

  /* Utility classes */
  .animate-fade-up   { animation: fadeUp 0.65s cubic-bezier(.22,1,.36,1) both; }
  .animate-fade-in   { animation: fadeIn 0.5s ease both; }
  .animate-scale-in  { animation: scaleIn 0.55s cubic-bezier(.22,1,.36,1) both; }
  .animate-slide-r   { animation: slideRight 0.6s cubic-bezier(.22,1,.36,1) both; }
  .animate-float     { animation: float 4s ease-in-out infinite; }
  .animate-badge-pop { animation: badge-pop 0.5s cubic-bezier(.34,1.56,.64,1) both; }

  /* Shimmer text */
  .text-shimmer {
    background: linear-gradient(90deg,
      #c084fc 0%, #e879f9 20%, #818cf8 40%, #38bdf8 60%, #c084fc 80%, #e879f9 100%
    );
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: shimmer 4s linear infinite;
  }

  /* Card hover transitions */
  .card-hover {
    transition: background 0.25s ease, border-color 0.25s ease,
                transform 0.3s cubic-bezier(.22,1,.36,1), box-shadow 0.3s ease;
  }
  .card-hover:hover {
    background: var(--bg-surface-hover) !important;
    border-color: var(--border-accent) !important;
    transform: translateY(-4px);
    box-shadow: 0 16px 48px rgba(168,85,247,0.15);
  }

  /* Magnetic CTA button */
  .btn-primary {
    position: relative;
    overflow: hidden;
    transition: transform 0.25s cubic-bezier(.34,1.56,.64,1), box-shadow 0.25s ease;
    animation: pulse-ring 2.8s ease-in-out infinite;
  }
  .btn-primary::before {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.15), transparent);
    opacity: 0;
    transition: opacity 0.25s;
  }
  .btn-primary:hover { transform: scale(1.05); box-shadow: 0 12px 48px rgba(168,85,247,0.5); }
  .btn-primary:hover::before { opacity: 1; }
  .btn-primary:active { transform: scale(0.98); }

  /* Ghost button */
  .btn-ghost {
    transition: color 0.2s, border-color 0.2s, background 0.2s, transform 0.2s;
  }
  .btn-ghost:hover {
    color: #fff;
    border-color: rgba(168,85,247,0.6);
    background: rgba(168,85,247,0.08);
    transform: translateY(-1px);
  }

  /* Plan card active ring */
  .plan-active {
    border-color: var(--border-accent) !important;
    box-shadow: 0 0 0 1px rgba(168,85,247,0.4), 0 20px 60px rgba(168,85,247,0.2);
  }

  /* Floating orb background blobs */
  .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    pointer-events: none;
    animation: glow-drift 10s ease-in-out infinite;
  }

  /* Icon micro bounce */
  .icon-wrap {
    transition: transform 0.3s cubic-bezier(.34,1.56,.64,1);
  }
  .card-hover:hover .icon-wrap {
    transform: scale(1.2) rotate(-6deg);
  }

  /* Star rating */
  .star { animation: star-spin 6s linear infinite; }

  /* Stagger helpers */
  .delay-0  { animation-delay: 0s; }
  .delay-1  { animation-delay: 0.08s; }
  .delay-2  { animation-delay: 0.16s; }
  .delay-3  { animation-delay: 0.24s; }
  .delay-4  { animation-delay: 0.32s; }
  .delay-5  { animation-delay: 0.40s; }

  /* ── Logo wordmark ── */
  .logo-thumb {
    color: rgba(255,255,255,0.92);
    font-family: var(--font-display);
    font-weight: 900;
    letter-spacing: -1px;
  }
  .logo-lify {
    background: linear-gradient(135deg, #c084fc 0%, #818cf8 50%, #38bdf8 100%);
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: shimmer 5s linear infinite;
  }
  .logo-dot {
    display: inline-block;
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #a855f7;
    margin-left: 2px;
    margin-bottom: 10px;
    vertical-align: bottom;
    box-shadow: 0 0 8px #a855f7;
    animation: pulse-ring 2s ease-in-out infinite;
  }

  /* ── Thumbnail preview card ── */
  @keyframes scan-line {
    0%   { top: 0%; }
    100% { top: 100%; }
  }
  @keyframes tag-pop {
    from { opacity: 0; transform: scale(0.8) translateY(6px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }
  @keyframes bar-fill {
    from { width: 0%; }
    to   { width: var(--fill); }
  }
  .thumb-card { animation: scaleIn 0.55s 0.3s cubic-bezier(.22,1,.36,1) both, float 5s 1s ease-in-out infinite; }
  .thumb-scan::after {
    content: '';
    position: absolute;
    left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, transparent, rgba(168,85,247,0.8), transparent);
    animation: scan-line 2.5s ease-in-out infinite;
    pointer-events: none;
  }
  .thumb-tag { animation: tag-pop 0.4s cubic-bezier(.34,1.56,.64,1) both; }
  .stat-bar { animation: bar-fill 1.2s 1s ease-out both; }
`;

/* ─── InView hook ─────────────────────────────────────────────────────── */
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

/* ─── Section reveal wrapper ─────────────────────────────────────────── */
function Reveal({ children, className = "", delay = 0, style = {} }) {
  const [ref, visible] = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(36px)",
        transition: `opacity 0.65s ${delay}s cubic-bezier(.22,1,.36,1), transform 0.65s ${delay}s cubic-bezier(.22,1,.36,1)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ─── Orb component ───────────────────────────────────────────────────── */
function Orb({ style }) {
  return <div className="orb" style={style} />;
}

/* ─── Section label ───────────────────────────────────────────────────── */
function SectionLabel({ children }) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 8,
      background: "rgba(168,85,247,0.1)",
      border: "1px solid rgba(168,85,247,0.25)",
      borderRadius: 100, padding: "5px 16px", marginBottom: 20,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#a855f7", display: "inline-block" }} />
      <span style={{ color: "#c084fc", fontSize: 12, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase", fontFamily: "var(--font-body)" }}>
        {children}
      </span>
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────────────────── */
/* ─── Thumblify Logo Wordmark ────────────────────────────────────────
 *  Use <ThumbLogo size={22} /> inside your Navbar component.
 *  The .logo-lify class applies the animated shimmer gradient.
 * ────────────────────────────────────────────────────────────────── */
export function ThumbLogo({ size = 22 }) {
  return (
    <span style={{
      fontFamily: "var(--font-display, 'Syne', sans-serif)",
      fontWeight: 900,
      fontSize: size,
      letterSpacing: -0.8,
      display: "inline-flex",
      alignItems: "flex-end",
      gap: 0,
      userSelect: "none",
    }}>
      <span className="logo-thumb">Thumb</span>
      <span className="logo-lify">lify</span>
      <span className="logo-dot" />
    </span>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [hoveredCard, setHoveredCard] = useState(null);
  const [activePlan, setActivePlan] = useState("pro");

  const features = [
    { icon: "🧠", title: "AI-Powered Generation", description: "State-of-the-art models trained on millions of viral thumbnails to understand what gets clicks." },
    { icon: "⚡", title: "Instant Output", description: "Sub-3-second generation. No queues, no waiting — just results the moment you hit generate." },
    { icon: "🎨", title: "20+ Visual Styles", description: "Bold, cinematic, minimal, neon, illustrated — pick a style that matches your brand and niche." },
    { icon: "📐", title: "Platform-Optimized", description: "Perfect dimensions and specs for YouTube, Shorts, Instagram Reels, and TikTok — every time." },
  ];

  const testimonials = [
    { name: "Marcus Webb", role: "Finance Creator · 820K subs", content: "My CTR went from 4.2% to 9.1% in the first month. The AI understands what finance audiences click on.", avatar: "MW", rating: 5 },
    { name: "Sara Kim", role: "Lifestyle Vlogger · 1.4M subs", content: "I used to spend 2 hours on every thumbnail. Now I get 4 stunning options in under 10 seconds.", avatar: "SK", rating: 5 },
    { name: "Dev Patel", role: "Tech Reviewer · 390K subs", content: "The cinematic style is insane — my thumbnails finally look like they belong next to the big channels.", avatar: "DP", rating: 5 },
  ];

  const plans = [
    {
      id: "starter",
      name: "Starter",
      price: "$0",
      credits: "15 credits / mo",
      features: ["15 thumbnail generations", "Standard styles", "720p download", "Community access"],
    },
    {
      id: "pro",
      name: "Pro",
      price: "$19",
      credits: "200 credits / mo",
      features: ["200 thumbnail generations", "All 20+ styles", "4K download", "Priority generation", "Batch export", "Analytics dashboard"],
      popular: true,
    },
    {
      id: "agency",
      name: "Agency",
      price: "$79",
      credits: "Unlimited credits",
      features: ["Unlimited generations", "White-label exports", "Team workspace (5 seats)", "API access", "Custom brand presets", "Dedicated support"],
    },
  ];

  return (
    <>
      {/* Inject global styles */}
      <style>{GLOBAL_CSS}</style>

      <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #060412 0%, #0e0520 40%, #060412 100%)", color: "#fff", overflowX: "hidden" }}>

        {/* ── Hero Section ──────────────────────────────────────────── */}
        <section style={{ position: "relative", padding: "120px 24px 100px", overflow: "hidden" }}>
          {/* Background orbs */}
          <Orb style={{ width: 600, height: 600, background: "radial-gradient(circle, rgba(124,58,237,0.4), transparent)", top: "-200px", left: "50%", transform: "translateX(-50%)", animationDelay: "0s" }} />
          <Orb style={{ width: 300, height: 300, background: "radial-gradient(circle, rgba(56,189,248,0.2), transparent)", top: "20%", right: "5%", animationDelay: "3s" }} />
          <Orb style={{ width: 200, height: 200, background: "radial-gradient(circle, rgba(232,121,249,0.25), transparent)", bottom: "10%", left: "8%", animationDelay: "6s" }} />

          <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative" }}>
            <div style={{ display: "grid", gap: 64, gridTemplateColumns: "1fr 1fr", alignItems: "center" }}>

              {/* Left column */}
              <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                {/* Badge label */}
                <div className="animate-badge-pop" style={{ animationDelay: "0.1s" }}>
                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: 8,
                    background: "rgba(168,85,247,0.1)",
                    border: "1px solid rgba(168,85,247,0.3)",
                    borderRadius: 100, padding: "7px 18px",
                    animation: "border-glow 3s ease-in-out infinite",
                  }}>
                    <span style={{ fontSize: 14 }}>✨</span>
                    <span style={{ color: "#c084fc", fontSize: 13, fontWeight: 600, fontFamily: "var(--font-body)" }}>AI Thumbnail Generator — Now Live</span>
                  </div>
                </div>

                {/* Heading */}
                <div className="animate-fade-up" style={{ animationDelay: "0.2s" }}>
                  <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px,4.5vw,68px)", fontWeight: 900, lineHeight: 1.02, letterSpacing: -2, margin: 0 }}>
                    <span style={{ color: "#fff" }}>Create Scroll-</span>
                    <br />
                    <span style={{ color: "#fff" }}>Stopping</span>
                    <br />
                    <span className="text-shimmer">Thumbnails</span>
                    <br />
                    <span style={{ color: "#fff" }}>in Seconds</span>
                  </h1>
                </div>

                {/* Subtext */}
                <div className="animate-fade-up" style={{ animationDelay: "0.35s" }}>
                  <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 18, lineHeight: 1.7, margin: 0, fontFamily: "var(--font-body)", maxWidth: 460 }}>
                    Turn ideas into high-converting thumbnails instantly — powered by AI trained on 10M+ viral videos.
                  </p>
                </div>

                {/* CTA buttons */}
                <div className="animate-fade-up" style={{ animationDelay: "0.48s", display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
                  {/* Generate Now → navigate("/generate") */}
                  <button
                    className="btn-primary"
                    onClick={() => navigate("/generate")}
                    style={{
                      background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 60%, #c084fc 100%)",
                      border: "none", color: "#fff", borderRadius: 14,
                      padding: "15px 36px", fontSize: 16, fontWeight: 700,
                      cursor: "pointer", fontFamily: "var(--font-body)",
                    }}
                  >
                    Generate Now ⚡
                  </button>

                  {/* View Creations → navigate("/community") */}
                  <button
                    className="btn-ghost"
                    onClick={() => navigate("/community")}
                    style={{
                      background: "transparent",
                      border: "1px solid rgba(255,255,255,0.15)",
                      color: "rgba(255,255,255,0.65)",
                      borderRadius: 14, padding: "15px 32px",
                      fontSize: 16, fontWeight: 500, cursor: "pointer",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    View Creations →
                  </button>
                </div>

                {/* Social proof strip */}
                <div className="animate-fade-in" style={{ animationDelay: "0.65s", display: "flex", gap: 24, alignItems: "center", marginTop: 8 }}>
                  <div style={{ display: "flex" }}>
                    {["#7c3aed","#6366f1","#0ea5e9","#10b981"].map((c, i) => (
                      <div key={i} style={{ width: 30, height: 30, borderRadius: "50%", background: c, border: "2px solid #060412", marginLeft: i > 0 ? -8 : 0, zIndex: 4-i }} />
                    ))}
                  </div>
                  <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, fontFamily: "var(--font-body)" }}>
                    <strong style={{ color: "rgba(255,255,255,0.75)" }}>10,000+</strong> creators generating daily
                  </span>
                </div>
              </div>

              {/* Right column — thumbnail preview */}
              <div className="thumb-card" style={{ position: "relative" }}>

                {/* Ambient glow behind card */}
                <div style={{
                  position: "absolute", inset: "-24px",
                  background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(124,58,237,0.35), transparent)",
                  filter: "blur(32px)", pointerEvents: "none", zIndex: 0,
                }} />

                {/* Main card shell */}
                <div style={{
                  position: "relative", zIndex: 1,
                  background: "rgba(14,8,36,0.85)",
                  border: "1px solid rgba(168,85,247,0.25)",
                  borderRadius: 22,
                  overflow: "hidden",
                  boxShadow: "0 32px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)",
                  backdropFilter: "blur(12px)",
                }}>

                  {/* ── Card header toolbar ── */}
                  <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "12px 16px",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    background: "rgba(0,0,0,0.3)",
                  }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      {["#ff5f57","#febc2e","#28c840"].map((c) => (
                        <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />
                      ))}
                    </div>
                    <div style={{
                      fontSize: 11, color: "rgba(255,255,255,0.35)",
                      fontFamily: "var(--font-body)", letterSpacing: 0.5,
                    }}>thumblify.ai / generate</div>
                    <div style={{
                      fontSize: 10, color: "#a855f7",
                      fontFamily: "var(--font-body)", fontWeight: 600,
                      background: "rgba(168,85,247,0.12)",
                      border: "1px solid rgba(168,85,247,0.3)",
                      borderRadius: 6, padding: "2px 8px",
                    }}>● LIVE</div>
                  </div>

                  {/* ── Thumbnail canvas area ── */}
                  <div className="thumb-scan" style={{
                    position: "relative",
                    aspectRatio: "16/9",
                    background: "linear-gradient(135deg, #0f0528 0%, #1a0545 40%, #0d1f40 100%)",
                    overflow: "hidden",
                  }}>
                    {/* Sky gradient layer */}
                    <div style={{
                      position: "absolute", inset: 0,
                      background: "linear-gradient(180deg, rgba(56,189,248,0.08) 0%, transparent 50%)",
                    }} />

                    {/* Big bold title text mock */}
                    <div style={{
                      position: "absolute", top: "14%", left: "6%", right: "38%",
                    }}>
                      <div style={{
                        fontFamily: "var(--font-display)", fontWeight: 900,
                        fontSize: "clamp(13px,2.4vw,22px)",
                        lineHeight: 1.1, color: "#fff",
                        textShadow: "0 2px 20px rgba(0,0,0,0.8)",
                        letterSpacing: -0.5,
                      }}>
                        I Made
                        <br />
                        <span style={{ color: "#fbbf24" }}>$10,000</span>
                        <br />
                        in 30 Days
                      </div>
                      <div style={{
                        marginTop: 8,
                        fontFamily: "var(--font-body)", fontSize: "clamp(8px,1.2vw,11px)",
                        color: "rgba(255,255,255,0.5)", letterSpacing: 0.3,
                      }}>
                        (Here's exactly how)
                      </div>
                    </div>

                    {/* Right side — illustrated person silhouette */}
                    <div style={{
                      position: "absolute", right: "4%", bottom: 0, top: "5%",
                      width: "36%",
                      display: "flex", alignItems: "flex-end", justifyContent: "center",
                    }}>
                      {/* Simplified avatar silhouette using CSS shapes */}
                      <div style={{ position: "relative", width: "100%", height: "100%" }}>
                        {/* Head */}
                        <div style={{
                          position: "absolute", top: "8%", left: "50%", transform: "translateX(-50%)",
                          width: "38%", aspectRatio: "1",
                          borderRadius: "50%",
                          background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
                          boxShadow: "0 4px 20px rgba(251,191,36,0.4)",
                        }} />
                        {/* Body */}
                        <div style={{
                          position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)",
                          width: "60%", height: "62%",
                          borderRadius: "50% 50% 0 0 / 30% 30% 0 0",
                          background: "linear-gradient(180deg, #7c3aed, #4c1d95)",
                          boxShadow: "0 -4px 30px rgba(124,58,237,0.5)",
                        }} />
                        {/* Arm left */}
                        <div style={{
                          position: "absolute", bottom: "30%", left: "12%",
                          width: "18%", height: "35%",
                          borderRadius: 20,
                          background: "linear-gradient(180deg, #7c3aed, #4c1d95)",
                          transform: "rotate(20deg)",
                        }} />
                        {/* Pointing arrow effect */}
                        <div style={{
                          position: "absolute", bottom: "48%", left: "0%",
                          fontSize: "clamp(8px,1.5vw,14px)",
                          color: "#fbbf24",
                          animation: "pulse-ring 1.5s ease-in-out infinite",
                          filter: "drop-shadow(0 0 6px #fbbf24)",
                        }}>👈</div>
                      </div>
                    </div>

                    {/* Money bag icon bottom-left */}
                    <div style={{
                      position: "absolute", bottom: "8%", left: "6%",
                      fontSize: "clamp(16px,2.5vw,24px)",
                      filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.6))",
                    }}>💰</div>

                    {/* Trending up badge */}
                    <div className="thumb-tag" style={{
                      animationDelay: "1.2s",
                      position: "absolute", bottom: "10%", left: "20%",
                      background: "rgba(16,185,129,0.9)",
                      borderRadius: 6, padding: "3px 8px",
                      fontSize: "clamp(7px,1vw,10px)",
                      fontFamily: "var(--font-body)", fontWeight: 700, color: "#fff",
                      display: "flex", alignItems: "center", gap: 4,
                    }}>
                      ↑ 340% CTR
                    </div>

                    {/* AI label watermark */}
                    <div style={{
                      position: "absolute", top: 8, right: 8,
                      background: "rgba(0,0,0,0.6)",
                      borderRadius: 6, padding: "2px 8px",
                      fontSize: "clamp(7px,0.9vw,9px)",
                      fontFamily: "var(--font-body)", color: "rgba(255,255,255,0.4)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}>AI Generated</div>
                  </div>

                  {/* ── Bottom stats bar ── */}
                  <div style={{
                    padding: "14px 16px",
                    display: "flex", alignItems: "center", gap: 16,
                    borderTop: "1px solid rgba(255,255,255,0.06)",
                    background: "rgba(0,0,0,0.25)",
                  }}>
                    {/* Style chips */}
                    <div style={{ display: "flex", gap: 6, flex: 1 }}>
                      {[["Bold", "#a855f7", true], ["Cinematic", "#6366f1", false], ["Minimal", "#0ea5e9", false]].map(([label, color, active]) => (
                        <div key={label} style={{
                          fontSize: 10, fontFamily: "var(--font-body)", fontWeight: 600,
                          padding: "3px 10px", borderRadius: 100,
                          background: active ? color : "rgba(255,255,255,0.05)",
                          border: `1px solid ${active ? color : "rgba(255,255,255,0.08)"}`,
                          color: active ? "#fff" : "rgba(255,255,255,0.35)",
                          transition: "all 0.2s",
                        }}>{label}</div>
                      ))}
                    </div>

                    {/* CTR meter */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 90 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", fontFamily: "var(--font-body)" }}>Est. CTR</span>
                        <span style={{ fontSize: 10, color: "#10b981", fontFamily: "var(--font-body)", fontWeight: 700 }}>9.4%</span>
                      </div>
                      <div style={{ height: 3, borderRadius: 4, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                        <div className="stat-bar" style={{
                          height: "100%", borderRadius: 4,
                          background: "linear-gradient(90deg, #7c3aed, #10b981)",
                          "--fill": "82%",
                        }} />
                      </div>
                    </div>
                  </div>

                </div>

                {/* Floating variation pills */}
                <div className="thumb-tag" style={{
                  animationDelay: "0.9s",
                  position: "absolute", top: -14, right: 20,
                  background: "rgba(14,8,36,0.9)",
                  border: "1px solid rgba(168,85,247,0.4)",
                  borderRadius: 100, padding: "6px 14px",
                  display: "flex", alignItems: "center", gap: 8,
                  backdropFilter: "blur(8px)",
                }}>
                  {["🔥","⚡","✨"].map((e, i) => (
                    <span key={i} style={{ fontSize: 13 }}>{e}</span>
                  ))}
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", fontFamily: "var(--font-body)" }}>4 variations ready</span>
                </div>

                {/* Download badge */}
                <div className="thumb-tag" style={{
                  animationDelay: "1.4s",
                  position: "absolute", bottom: -16, left: 20,
                  background: "rgba(14,8,36,0.9)",
                  border: "1px solid rgba(16,185,129,0.4)",
                  borderRadius: 100, padding: "6px 14px",
                  display: "flex", alignItems: "center", gap: 6,
                  backdropFilter: "blur(8px)",
                }}>
                  <span style={{ fontSize: 11, color: "#10b981", fontFamily: "var(--font-body)", fontWeight: 700 }}>↓ 4K ready</span>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", fontFamily: "var(--font-body)" }}>· 2.3s</span>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* ── Features Section ──────────────────────────────────────── */}
        <section style={{ position: "relative", padding: "100px 24px", background: "rgba(0,0,0,0.4)", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <Orb style={{ width: 400, height: 400, background: "radial-gradient(circle, rgba(99,102,241,0.2), transparent)", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} />
          <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative" }}>
            {/* Section heading */}
            <Reveal style={{ textAlign: "center", marginBottom: 64 }}>
              <SectionLabel>Why Creators Choose Us</SectionLabel>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(32px,3.5vw,52px)", fontWeight: 800, letterSpacing: -1.5, color: "#fff", margin: 0 }}>
                Built for Creators Who{" "}
                <span style={{ background: "linear-gradient(135deg,#a855f7,#6366f1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Compete</span>
              </h2>
            </Reveal>

            <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(4,1fr)" }}>
              {features.map((feature, i) => (
                <Reveal key={i} delay={i * 0.09}>
                  <div
                    className="card-hover"
                    onMouseEnter={() => setHoveredCard(i)}
                    onMouseLeave={() => setHoveredCard(null)}
                    style={{
                      background: hoveredCard === i ? "var(--bg-surface-hover)" : "var(--bg-surface)",
                      border: `1px solid ${hoveredCard === i ? "var(--border-accent)" : "var(--border)"}`,
                      borderRadius: 20, padding: 32, cursor: "default",
                    }}
                  >
                    <div className="icon-wrap" style={{ fontSize: 36, marginBottom: 20, display: "inline-block" }}>{feature.icon}</div>
                    <h3 style={{ fontFamily: "var(--font-display)", fontSize: 19, fontWeight: 700, color: "#fff", marginBottom: 12, letterSpacing: -0.4 }}>{feature.title}</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.7, margin: 0, fontFamily: "var(--font-body)" }}>{feature.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Testimonials Section ──────────────────────────────────── */}
        <section style={{ position: "relative", padding: "100px 24px", overflow: "hidden" }}>
          <Orb style={{ width: 500, height: 500, background: "radial-gradient(circle, rgba(232,121,249,0.12), transparent)", top: "0", right: "-10%", animationDelay: "2s" }} />
          <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative" }}>
            {/* Section heading */}
            <Reveal style={{ textAlign: "center", marginBottom: 64 }}>
              <SectionLabel>Creator Love</SectionLabel>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(32px,3.5vw,52px)", fontWeight: 800, letterSpacing: -1.5, color: "#fff", margin: 0 }}>
                10,000+ Creators{" "}
                <span style={{ background: "linear-gradient(135deg,#a855f7,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Can't Be Wrong</span>
              </h2>
            </Reveal>

            <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(3,1fr)" }}>
              {testimonials.map((t, i) => (
                <Reveal key={i} delay={i * 0.1}>
                  <div
                    className="card-hover"
                    style={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border)",
                      borderRadius: 20, padding: 32,
                    }}
                  >
                    {/* Rating stars */}
                    <div style={{ display: "flex", gap: 3, marginBottom: 20 }}>
                      {Array(t.rating).fill(0).map((_, si) => (
                        <span key={si} style={{ color: "#fbbf24", fontSize: 16 }}>★</span>
                      ))}
                    </div>

                    {/* Quote */}
                    <p style={{
                      color: "rgba(255,255,255,0.75)", fontSize: 15, lineHeight: 1.75,
                      fontFamily: "var(--font-body)", fontStyle: "italic",
                      marginBottom: 28, margin: "0 0 28px",
                    }}>
                      "{t.content}"
                    </p>

                    {/* Author avatar + name/role */}
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{
                        width: 44, height: 44, borderRadius: "50%",
                        background: "linear-gradient(135deg,#7c3aed,#6366f1)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14, color: "#fff",
                        flexShrink: 0,
                      }}>
                        {t.avatar}
                      </div>
                      <div>
                        <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 15, color: "#fff" }}>{t.name}</div>
                        <div style={{ color: "var(--text-muted)", fontSize: 12, fontFamily: "var(--font-body)", marginTop: 2 }}>{t.role}</div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Pricing Section ───────────────────────────────────────── */}
        <section style={{ position: "relative", padding: "100px 24px", background: "rgba(0,0,0,0.5)", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <Orb style={{ width: 600, height: 400, background: "radial-gradient(ellipse, rgba(124,58,237,0.18), transparent)", top: "50%", left: "50%", transform: "translate(-50%,-50%)", animationDelay: "1s" }} />
          <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative" }}>
            {/* Section heading */}
            <Reveal style={{ textAlign: "center", marginBottom: 64 }}>
              <SectionLabel>Pricing</SectionLabel>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(32px,3.5vw,52px)", fontWeight: 800, letterSpacing: -1.5, color: "#fff", margin: 0 }}>
                Start Free.{" "}
                <span style={{ background: "linear-gradient(135deg,#a855f7,#c084fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Scale Fast.</span>
              </h2>
            </Reveal>

            <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(3,1fr)" }}>
              {plans.map((plan, i) => (
                <Reveal key={plan.id} delay={i * 0.09}>
                  <div
                    className={`card-hover ${activePlan === plan.id ? "plan-active" : ""}`}
                    onClick={() => setActivePlan(plan.id)}
                    style={{
                      background: plan.popular ? "rgba(124,58,237,0.1)" : "var(--bg-surface)",
                      border: `1px solid ${activePlan === plan.id ? "var(--border-accent)" : plan.popular ? "rgba(168,85,247,0.3)" : "var(--border)"}`,
                      borderRadius: 22, padding: 36,
                      cursor: "pointer", position: "relative",
                      transition: "all 0.3s cubic-bezier(.22,1,.36,1)",
                    }}
                  >
                    {/* "Most Popular" badge */}
                    {plan.popular && (
                      <div style={{
                        position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)",
                        background: "linear-gradient(135deg,#7c3aed,#a855f7)",
                        color: "#fff", fontSize: 11, fontWeight: 700,
                        padding: "5px 18px", borderRadius: 100,
                        fontFamily: "var(--font-body)", letterSpacing: 1, textTransform: "uppercase",
                        whiteSpace: "nowrap",
                      }}>
                        Most Popular
                      </div>
                    )}

                    {/* Plan name */}
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 6 }}>{plan.name}</div>

                    {/* Price */}
                    <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 4 }}>
                      <span style={{ fontFamily: "var(--font-display)", fontSize: 42, fontWeight: 900, color: "#fff", letterSpacing: -2 }}>{plan.price}</span>
                      {plan.price !== "$0" && <span style={{ color: "var(--text-muted)", fontSize: 15, fontFamily: "var(--font-body)" }}>/mo</span>}
                    </div>

                    {/* Credits */}
                    <div style={{ color: "#a855f7", fontSize: 13, fontWeight: 600, fontFamily: "var(--font-body)", marginBottom: 28 }}>{plan.credits}</div>

                    {/* Get Started button */}
                    <button
                      className={plan.popular ? "btn-primary" : "btn-ghost"}
                      style={{
                        width: "100%", padding: "13px", borderRadius: 12,
                        fontSize: 15, fontWeight: 700, cursor: "pointer",
                        fontFamily: "var(--font-body)", marginBottom: 28,
                        ...(plan.popular
                          ? { background: "linear-gradient(135deg,#7c3aed,#a855f7)", border: "none", color: "#fff" }
                          : { background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)" }),
                      }}
                    >
                      Get Started
                    </button>

                    {/* Features list */}
                    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
                      {plan.features.map((f, fi) => (
                        <li key={fi} style={{ display: "flex", alignItems: "center", gap: 10, color: "rgba(255,255,255,0.65)", fontSize: 14, fontFamily: "var(--font-body)" }}>
                          <span style={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(168,85,247,0.2)", border: "1px solid rgba(168,85,247,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#a855f7", flexShrink: 0 }}>✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>

                    {/* active state indicator */}
                    {activePlan === plan.id && (
                      <div style={{ position: "absolute", bottom: 12, right: 16, fontSize: 10, color: "#a855f7", fontFamily: "var(--font-body)", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", opacity: 0.7 }}>
                        Selected ✓
                      </div>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA Section ───────────────────────────────────────────── */}
        <section style={{ position: "relative", padding: "120px 24px", overflow: "hidden" }}>
          <Orb style={{ width: 700, height: 500, background: "radial-gradient(ellipse, rgba(124,58,237,0.35), transparent)", top: "50%", left: "50%", transform: "translate(-50%,-50%)", animationDelay: "0s" }} />
          <Orb style={{ width: 300, height: 300, background: "radial-gradient(circle, rgba(56,189,248,0.15), transparent)", top: "20%", right: "10%", animationDelay: "4s" }} />

          <div style={{ maxWidth: 720, margin: "0 auto", position: "relative" }}>
            <Reveal>
              {/* CTA card */}
              <div style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(168,85,247,0.25)",
                borderRadius: 28, padding: "72px 56px",
                textAlign: "center",
                boxShadow: "0 0 80px rgba(124,58,237,0.2), inset 0 1px 0 rgba(255,255,255,0.06)",
                animation: "border-glow 4s ease-in-out infinite",
              }}>
                <div style={{ fontSize: 44, marginBottom: 20 }}>🚀</div>

                {/* Heading */}
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(30px,4vw,52px)", fontWeight: 900, letterSpacing: -2, color: "#fff", marginBottom: 16, lineHeight: 1.05 }}>
                  Ready to{" "}
                  <span className="text-shimmer">10× Your CTR?</span>
                </h2>

                {/* Subtext */}
                <p style={{ color: "var(--text-muted)", fontSize: 17, fontFamily: "var(--font-body)", lineHeight: 1.7, marginBottom: 40, maxWidth: 420, marginLeft: "auto", marginRight: "auto" }}>
                  Join 10,000+ creators already generating thumbnails that stop the scroll. Free to start — no credit card required.
                </p>

                {/* "Generate Your First Thumbnail" button → navigate("/generate") */}
                <button
                  className="btn-primary"
                  onClick={() => navigate("/generate")}
                  style={{
                    background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 60%, #c084fc 100%)",
                    border: "none", color: "#fff", borderRadius: 16,
                    padding: "18px 48px", fontSize: 17, fontWeight: 700,
                    cursor: "pointer", fontFamily: "var(--font-body)",
                  }}
                >
                  Generate Your First Thumbnail ⚡
                </button>

                <div style={{ marginTop: 20, color: "rgba(255,255,255,0.25)", fontSize: 13, fontFamily: "var(--font-body)" }}>
                  ✓ Free plan &nbsp;·&nbsp; ✓ No watermarks on first 10 &nbsp;·&nbsp; ✓ Cancel anytime
                </div>
              </div>
            </Reveal>
          </div>
        </section>

      </div>
    </>
  );
}