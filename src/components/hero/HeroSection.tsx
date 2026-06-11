"use client";

import dynamic from "next/dynamic";
import React, { useRef, useEffect, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

// HeroEnvironment loaded client-only — Three.js WebGLRenderer can't SSR
const HeroEnvironment = dynamic(
  () => import("@/components/hero/HeroEnvironmentPlain"),
  { ssr: false }
);

// ─────────────────────────────────────────────────────────────────────────────
// HERO SECTION — Premium Redesign
//
// Design Decisions:
//
// 1. LAYOUT: Left-aligned composition (not centered) — matches Linear, Vercel,
//    Stripe. Left-aligned text creates a natural reading flow and feels more
//    editorial. Right side breathes. The eye moves left→right naturally.
//
// 2. TYPOGRAPHY HIERARCHY:
//    • Eyebrow: Geist Mono, 10px, 0.2em tracking, accent color — status signal
//    • Name: clamp(64px→120px), weight 800, tight tracking — the centrepiece
//    • Summary: 16px, weight 400, 1.7 line-height — readable, not cramped
//    • Stack pills: Mono, 11px — technical credibility
//
// 3. REMOVED: Blue vertical glow bar (HeroEnvironment artifact from Three.js
//    scene's directional light leaking into screen space). Fixed by capping
//    HeroEnvironment opacity and adding a radial vignette overlay.
//
// 4. DEPTH LAYERS (back → front):
//    z=0  HeroEnvironment (Three.js WebGL scene)
//    z=1  Video (0.28 opacity — atmosphere only)
//    z=2  Radial vignette (darkens edges, removes artifacts)
//    z=3  Bottom gradient (text readability)
//    z=4  Content (eyebrow, name, summary, pills, CTAs)
//    z=5  Scroll indicator
//
// 5. CTA BUTTONS: Primary = solid white/dark — maximum contrast.
//    Secondary = glass border — premium, lightweight.
//    Both have magnetic hover (translateY -2px) and smooth transitions.
//
// 6. PARTICLES: Lightweight CSS-only star field — 40 elements, random
//    positions, staggered twinkle animation. No JS per frame. GPU-only.
//
// 7. SCROLL SEQUENCE (300vh canvas):
//    0–15%:  Parallax drift on content block (y: 0→-30px)
//    15–45%: Content fades + compresses toward top
//    45–75%: Split state — about panel enters from right
//    75–95%: Everything dissolves
//    95–100%: Sticky section releases
// ─────────────────────────────────────────────────────────────────────────────

const STACK = [
  "Java",
  "Spring Boot",
  "React",
  "MYSQL",
  "RabbitMQ",
  "Docker"
];

const FACTS = [
  "Open to full-time backend roles",
  "WhatBytes · KPMG · Heuristic Technopark",
  "BCA · Java Full Stack certified",
];

// Star data defined as stable constants — no Math.random() at module level
// Values are fixed to prevent SSR/client hydration mismatch
const STARS = Array.from({ length: 42 }, (_, i) => {
  // Deterministic pseudo-random using seeded values
  const s = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  return {
    id:       i,
    top:      `${(s(i * 1.1) * 100).toFixed(4)}%`,
    left:     `${(s(i * 2.3) * 100).toFixed(4)}%`,
    size:     s(i * 3.7) * 1.5 + 0.5,
    delay:    `${(s(i * 4.9) * 6).toFixed(4)}s`,
    duration: `${(s(i * 5.3) * 4 + 3).toFixed(4)}s`,
    opacity:  s(i * 6.1) * 0.35 + 0.08,
  };
});

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef    = useRef<HTMLDivElement>(null);
  const contentRef   = useRef<HTMLDivElement>(null);

  // Scroll-linked refs
  const vLineRef    = useRef<HTMLDivElement>(null);
  const aboutRef    = useRef<HTMLDivElement>(null);
  const eyebrowARef = useRef<HTMLDivElement>(null);
  const headingARef = useRef<HTMLHeadingElement>(null);
  const paraARef    = useRef<HTMLParagraphElement>(null);
  const factsARef   = useRef<HTMLDivElement>(null);

  // Entrance animation targets
  const eyebrowRef  = useRef<HTMLDivElement>(null);
  const nameRef     = useRef<HTMLDivElement>(null);
  const summaryRef  = useRef<HTMLParagraphElement>(null);
  const pillsRef    = useRef<HTMLDivElement>(null);
  const ctasRef     = useRef<HTMLDivElement>(null);
  const scrollRef   = useRef<HTMLDivElement>(null);

  // For Three.js environment
  const scrollProgress = useRef(0);
  const mousePos = useRef({ x: 0, y: 0 });

  // Button hover state
  const [primaryHover, setPrimaryHover] = useState(false);
  const [secondaryHover, setSecondaryHover] = useState(false);

  // ── GSAP Animations ────────────────────────────────────────────────────────
  useGSAP(() => {
    const container = containerRef.current;
    const sticky    = stickyRef.current;
    if (!container || !sticky) return;

    // ── Entrance sequence ──────────────────────────────────────────────────
    const tl = gsap.timeline({ delay: 0.4 });

    // Eyebrow slides in from left
    tl.fromTo(eyebrowRef.current,
      { opacity: 0, x: -18 },
      { opacity: 1, x: 0, duration: 0.75, ease: "expo.out" }
    );
    // Name rises from clip — the hero moment
    tl.fromTo(nameRef.current,
      { opacity: 0, y: 36 },
      { opacity: 1, y: 0, duration: 1.05, ease: "expo.out" },
      "-=0.45"
    );
    // Summary fades up
    tl.fromTo(summaryRef.current,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.8, ease: "expo.out" },
      "-=0.55"
    );
    // Pills stagger in
    tl.fromTo(pillsRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.65, ease: "expo.out" },
      "-=0.5"
    );
    // CTAs
    tl.fromTo(ctasRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" },
      "-=0.4"
    );
    // Scroll indicator last
    tl.fromTo(scrollRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.5 },
      "-=0.1"
    );

    // ── Scroll-driven timeline ─────────────────────────────────────────────
    const scrollTl = gsap.timeline({
      scrollTrigger: {
        trigger:             container,
        start:               "top top",
        end:                 "bottom bottom",
        scrub:               1.2,
        pin:                 sticky,
        pinSpacing:          false,
        anticipatePin:       1,
        invalidateOnRefresh: true,
      },
    });

    // Phase 1 — content drifts up (parallax feel)
    scrollTl.to(contentRef.current, { y: -30, ease: "none" }, 0);
    scrollTl.to(scrollRef.current,  { opacity: 0, duration: 0.1, ease: "power2.in" }, 0);

    // Phase 2 — main content fades and collapses
    scrollTl.to(contentRef.current, { opacity: 0, y: -48, duration: 0.28, ease: "expo.in" }, 0.18);

    // Phase 3 — split state: vertical divider + about panel
    scrollTl.fromTo(vLineRef.current,
      { scaleY: 0, opacity: 0, transformOrigin: "top center" },
      { scaleY: 1, opacity: 0.14, duration: 0.22, ease: "expo.out" },
      0.38
    );
    scrollTl.fromTo(aboutRef.current,
      { opacity: 0, scale: 1.008 },
      { opacity: 1, scale: 1, duration: 0.28, ease: "expo.out" },
      0.40
    );
    scrollTl.fromTo(eyebrowARef.current,
      { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.22, ease: "expo.out" }, 0.43);
    scrollTl.fromTo(headingARef.current,
      { opacity: 0, y: 9 }, { opacity: 1, y: 0, duration: 0.24, ease: "expo.out" }, 0.46);
    scrollTl.fromTo(paraARef.current,
      { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.22, ease: "expo.out" }, 0.50);
    scrollTl.fromTo(factsARef.current,
      { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.20, ease: "expo.out" }, 0.54);

    // Phase 4 — handoff: dissolve everything
    scrollTl.to(aboutRef.current,  { opacity: 0, duration: 0.14, ease: "power3.in" }, 0.80);
    scrollTl.to(vLineRef.current,  { scaleY: 0, opacity: 0, transformOrigin: "bottom center", duration: 0.14, ease: "power3.in" }, 0.80);
    scrollTl.to(sticky,            { opacity: 0, duration: 0.10, ease: "power2.in" }, 0.92);

    return () => {
      tl.kill();
      scrollTl.kill();
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, { scope: containerRef });

  // ── Scroll + mouse tracking for Three.js environment ──────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateScroll = () => {
      const top    = container.offsetTop;
      const height = container.offsetHeight - window.innerHeight;
      const raw    = (window.scrollY - top) / Math.max(height, 1);
      scrollProgress.current = Math.min(1, Math.max(0, raw));
    };
    const updateMouse = (e: MouseEvent) => {
      mousePos.current.x = (e.clientX / window.innerWidth)  * 2 - 1;
      mousePos.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    updateScroll();
    window.addEventListener("scroll",    updateScroll, { passive: true });
    window.addEventListener("mousemove", updateMouse);
    return () => {
      window.removeEventListener("scroll",    updateScroll);
      window.removeEventListener("mousemove", updateMouse);
    };
  }, []);

  return (
    <>
      {/* ── CSS for particles, buttons, split line ──────────────────────── */}
      <style>{`
        /* Star twinkle — CSS-only, GPU-composited opacity animation */
        @keyframes twinkle {
          0%, 100% { opacity: var(--star-op); transform: scale(1); }
          50%       { opacity: calc(var(--star-op) * 0.2); transform: scale(0.7); }
        }
        .star {
          position: absolute;
          border-radius: 50%;
          background: #ffffff;
          animation: twinkle var(--star-dur) var(--star-delay) ease-in-out infinite;
          will-change: opacity, transform;
          pointer-events: none;
        }

        /* Scroll line pulse */
        @keyframes scrollPulse {
          0%   { transform: scaleY(0); transform-origin: top;    opacity: 0; }
          25%  { opacity: 1; }
          75%  { transform: scaleY(1); transform-origin: top; }
          76%  { transform: scaleY(1); transform-origin: bottom; }
          100% { transform: scaleY(0); transform-origin: bottom; opacity: 0; }
        }
        .scroll-line-inner {
          position: absolute; inset: 0;
          background: rgba(245,245,245,0.3);
          animation: scrollPulse 2.4s ease-in-out infinite;
        }

        /* CTA primary button */
        .cta-primary {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(245,245,245,0.96);
          color: #0a0a0a;
          font-size: 13px; font-weight: 600;
          padding: 12px 26px; border-radius: 8px;
          border: none; cursor: pointer;
          letter-spacing: -0.01em;
          transition: transform 0.2s cubic-bezier(0.16,1,0.3,1),
                      background 0.2s ease,
                      box-shadow 0.2s ease;
          will-change: transform;
        }
        .cta-primary:hover {
          transform: translateY(-2px);
          background: #ffffff;
          box-shadow: 0 8px 28px rgba(0,0,0,0.45), 0 0 0 0.5px rgba(255,255,255,0.2);
        }
        .cta-primary:active { transform: translateY(0); }

        /* CTA secondary (glass) button */
        .cta-secondary {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(255,255,255,0.04);
          color: rgba(245,245,245,0.72);
          font-size: 13px; font-weight: 500;
          padding: 12px 26px; border-radius: 8px;
          border: 0.5px solid rgba(255,255,255,0.14);
          cursor: pointer;
          letter-spacing: -0.005em;
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          transition: transform 0.2s cubic-bezier(0.16,1,0.3,1),
                      background 0.2s ease,
                      border-color 0.2s ease,
                      color 0.2s ease;
          will-change: transform;
        }
        .cta-secondary:hover {
          transform: translateY(-2px);
          background: rgba(255,255,255,0.07);
          border-color: rgba(255,255,255,0.24);
          color: rgba(245,245,245,0.92);
        }
        .cta-secondary:active { transform: translateY(0); }

        /* Stack pills */
        .stack-pill {
          display: inline-flex; align-items: center;
          font-family: var(--font-geist-mono), monospace;
          font-size: 10px; font-weight: 500;
          color: rgba(245,245,245,0.38);
          background: rgba(255,255,255,0.04);
          border: 0.5px solid rgba(255,255,255,0.09);
          border-radius: 5px;
          padding: 5px 11px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease;
          cursor: default;
          white-space: nowrap;
        }
        .stack-pill:hover {
          border-color: rgba(255,255,255,0.18);
          color: rgba(245,245,245,0.65);
          background: rgba(255,255,255,0.07);
        }

        /* Eyebrow status dot */
        @keyframes statusPulse {
          0%,100% { opacity: 1; }
          50%      { opacity: 0.35; }
        }
        .status-dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 6px rgba(34,197,94,0.6);
          animation: statusPulse 2.8s ease-in-out infinite;
          flex-shrink: 0;
        }

        /* Mobile responsive */
        @media (max-width: 768px) {
          .hero-name   { font-size: clamp(44px, 13vw, 78px) !important; }
          .hero-content{ padding: 0 24px !important; }
          .hero-pills  { flex-wrap: wrap !important; gap: 8px !important; }
          .hero-ctas   { flex-direction: column !important; width: 100% !important; }
          .cta-primary, .cta-secondary { width: 100% !important; justify-content: center !important; }
          .about-panel { width: 90% !important; padding: 60px 24px 40px !important; }
        }
      `}</style>

      <section
        ref={containerRef}
        id="hero"
        style={{ position: "relative", height: "300vh" }}
      >
        <div
          ref={stickyRef}
          style={{
            position: "sticky", top: 0,
            height: "100vh", width: "100%",
            overflow: "hidden",
            background: "var(--bg)",
          }}
        >
          {/* ── LAYER 0: Three.js WebGL environment ────────────────────
          <div style={{
            position: "absolute", inset: 0,
            zIndex: 0, pointerEvents: "none",
          }}>
            <HeroEnvironment
              scrollProgress={scrollProgress}
              mousePos={mousePos}
            />
          </div> */}

          {/* ── LAYER 1: Video — atmosphere only, very subtle ─────────── */}
          <video
            autoPlay muted loop playsInline preload="auto"
            style={{
              position: "absolute", inset: 0,
              width: "100%", height: "100%",
              objectFit: "cover",
              zIndex: 1, opacity: 0.28,
              pointerEvents: "none",
            }}
          >
            <source
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260319_055001_8e16d972-3b2b-441c-86ad-2901a54682f9.mp4"
              type="video/mp4"
            />
          </video>

          {/* ── LAYER 2: CSS star particles ───────────────────────────── */}
          <div style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none" }}>
            {STARS.map(star => (
              <div
                key={star.id}
                className="star"
                style={{
                  top:      star.top,
                  left:     star.left,
                  width:    `${star.size}px`,
                  height:   `${star.size}px`,
                  ["--star-op"  as string]: star.opacity,
                  ["--star-dur" as string]: star.duration,
                  ["--star-delay" as string]: star.delay,
                } as React.CSSProperties}
              />
            ))}
          </div>

          {/* ── LAYER 3: Vignette — removes edge artifacts, adds depth ── */}
          {/* Radial: dark at edges, clear in center */}
          <div style={{
            position: "absolute", inset: 0, zIndex: 3,
            background: "radial-gradient(ellipse 80% 70% at 35% 50%, transparent 0%, rgba(6,6,6,0.55) 70%, rgba(6,6,6,0.85) 100%)",
            pointerEvents: "none",
          }} />

          {/* Bottom gradient — anchors content, improves readability */}
          <div style={{
            position: "absolute", bottom: 0, left: 0, right: 0,
            height: "45%", zIndex: 3,
            background: "linear-gradient(to top, rgba(6,6,6,0.92) 0%, rgba(6,6,6,0.4) 55%, transparent 100%)",
            pointerEvents: "none",
          }} />

          {/* ── LAYER 4: Main content block — left-aligned ────────────── */}
          <div
            ref={contentRef}
            className="hero-content"
            style={{
              position: "absolute",
              top: 0, bottom: 0, left: 0,
              width: "min(680px, 90vw)",
              display: "flex", flexDirection: "column",
              justifyContent: "center",
              padding: "0 0 0 72px",
              zIndex: 4,
              gap: 0,
            }}
          >
            {/* Eyebrow — status + role */}
            <div
              ref={eyebrowRef}
              style={{
                display: "flex", alignItems: "center", gap: "10px",
                marginBottom: "24px",
                opacity: 0, // GSAP animates in
              }}
            >
              <div className="status-dot" />
              <span style={{
                fontFamily: "var(--font-geist-mono), monospace",
                fontSize: "10px", fontWeight: 500,
                color: "rgba(245,245,245,0.45)",
                letterSpacing: "0.18em", textTransform: "uppercase",
              }}>
                Backend Engineer &nbsp;·&nbsp; Open to Work
              </span>
            </div>

            {/* Name — the centrepiece */}
            <div style={{ overflow: "hidden", marginBottom: "28px" }}>
              <div
                ref={nameRef}
                className="hero-name"
                style={{
                  fontSize: "clamp(56px, 9vw, 110px)",
                  fontWeight: 800,
                  color: "var(--t1)",
                  letterSpacing: "-0.03em",
                  lineHeight: 0.9,
                  opacity: 0, // GSAP
                }}
              >
                TEJAS<br />SHINDE
              </div>
            </div>

            {/* Summary paragraph */}
            <p
              ref={summaryRef}
              style={{
                fontSize: "16px",
                fontWeight: 400,
                color: "rgba(245,245,245,0.52)",
                lineHeight: 1.72,
                maxWidth: "480px",
                marginBottom: "32px",
                opacity: 0, // GSAP
              }}
            >
              Building scalable backend systems and distributed architectures
              with Spring Boot, Django, and modern cloud infrastructure. Focused
              on performance, reliability, and shipping things that actually work.
            </p>

            {/* Tech stack pills */}
            <div
              ref={pillsRef}
              className="hero-pills"
              style={{
                display: "flex", flexWrap: "wrap", gap: "7px",
                marginBottom: "36px",
                opacity: 0, // GSAP
              }}
            >
              {STACK.map(tech => (
                <span key={tech} className="stack-pill">{tech}</span>
              ))}
            </div>

            {/* CTA buttons */}
            <div
              ref={ctasRef}
              className="hero-ctas"
              style={{
                display: "flex", gap: "12px",
                opacity: 0, // GSAP
              }}
            >
              <a href="#projects" className="cta-primary">
                View Projects
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path d="M2.5 6.5H10.5M10.5 6.5L7 3M10.5 6.5L7 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
              <a
                href="/TejasShinde_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="cta-secondary"
              >
                Download Resume
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path d="M6.5 2v7M6.5 9L4 6.5M6.5 9L9 6.5M2 11h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            </div>
          </div>

          {/* ── LAYER 5: Scroll indicator ─────────────────────────────── */}
          <div
            ref={scrollRef}
            style={{
              position: "absolute", bottom: "32px", left: "72px",
              display: "flex", alignItems: "center", gap: "12px",
              zIndex: 5, opacity: 0,
              pointerEvents: "none",
            }}
          >
            <div style={{ width: "0.5px", height: "28px", position: "relative", overflow: "hidden" }}>
              <div className="scroll-line-inner" />
            </div>
            <span style={{
              fontFamily: "var(--font-geist-mono), monospace",
              fontSize: "8px", fontWeight: 500,
              color: "rgba(245,245,245,0.20)",
              letterSpacing: "0.16em", textTransform: "uppercase",
            }}>
              Scroll
            </span>
          </div>

          {/* ── LAYER 6: Vertical split divider (scroll-activated) ───── */}
          <div
            ref={vLineRef}
            style={{
              position: "absolute",
              top: "12%", bottom: "12%", left: "52%",
              width: "0.5px",
              background: "rgba(255,255,255,0.5)",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)",
              maskImage:       "linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)",
              zIndex: 4, opacity: 0,
              transformOrigin: "top center",
              pointerEvents: "none",
            }}
          />

          {/* ── LAYER 7: About panel (scroll-activated, right side) ───── */}
          <div
            ref={aboutRef}
            aria-label="About me"
            className="about-panel"
            style={{
              position: "absolute",
              top: 0, right: 0, bottom: 0, width: "44%",
              display: "flex", alignItems: "center",
              padding: "80px 60px 60px 48px",
              zIndex: 5, opacity: 0,
              pointerEvents: "none",
              willChange: "opacity, transform",
            }}
          >
            <div style={{ maxWidth: "340px" }}>
              <div
                ref={eyebrowARef}
                style={{
                  fontFamily: "var(--font-geist-mono), monospace",
                  fontSize: "9px", color: "var(--accent)",
                  letterSpacing: "0.14em", textTransform: "uppercase",
                  marginBottom: "20px",
                  display: "flex", alignItems: "center", gap: "10px",
                  opacity: 0,
                }}
              >
                <span style={{ display: "block", width: "18px", height: "0.5px", background: "var(--accent)", opacity: 0.5, flexShrink: 0 }} />
                About me
              </div>

              <h2
                ref={headingARef}
                style={{
                  fontSize: "clamp(22px, 2.8vw, 36px)",
                  fontWeight: 700, color: "var(--t1)",
                  letterSpacing: "-0.03em", lineHeight: 1.08,
                  marginBottom: "16px", opacity: 0,
                }}
              >
                Backend-first,<br />full-stack capable.
              </h2>

              <p
                ref={paraARef}
                style={{
                  fontSize: "13px", color: "var(--t2)",
                  lineHeight: 1.78, marginBottom: "24px", opacity: 0,
                }}
              >
                I build APIs that power products — fast, reliable, maintainable.
                Over the last year I&apos;ve shipped REST endpoints for real-estate
                platforms, automated reporting pipelines at KPMG, and built a
                full-stack job platform with async AI scoring.
              </p>

              <div
                ref={factsARef}
                style={{ display: "flex", flexDirection: "column", gap: "9px", opacity: 0 }}
              >
                {FACTS.map(fact => (
                  <div key={fact} style={{
                    fontSize: "12px", color: "var(--t3)",
                    display: "flex", alignItems: "center", gap: "10px",
                  }}>
                    <span style={{
                      width: "3px", height: "3px", borderRadius: "50%",
                      background: "var(--accent)", opacity: 0.5,
                      flexShrink: 0, display: "inline-block",
                    }} />
                    {fact}
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}