"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import RevealBlock from "@/components/ui/RevealBlock";

const CERTS = [
  "Java Full Stack Development — The Kiran Academy (2025)",
  "HackerRank Software Engineer Role (2025)",
  "HackerRank Problem Solving Intermediate (2025)",
  "Claude 101 — Anthropic (2025)",
];

export default function Education() {
  const gridRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const cards = gridRef.current?.querySelectorAll(".edu-card");
    if (!cards?.length) return;
    gsap.fromTo(cards,
      { opacity: 0, y: 30, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.72, ease: "expo.out", stagger: 0.09,
        scrollTrigger: { trigger: gridRef.current, start: "top 86%" },
        onComplete() {
          const certs = gridRef.current?.querySelectorAll(".cert-row");
          if (certs?.length) gsap.fromTo(certs, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.42, ease: "expo.out", stagger: 0.06, delay: 0.08 });
        }
      }
    );
    return () => ScrollTrigger.getAll().filter(t => t.trigger === gridRef.current).forEach(t => t.kill());
  }, { scope: gridRef });

  return (
    <section id="education" style={{ padding: "110px 0", borderTop: "0.5px solid var(--border)" }}>
      <style>{`
        .edu-card{background:rgba(13,13,13,0.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:0.5px solid var(--border);border-radius:14px;padding:32px;transition:border-color .25s ease,transform .25s ease,box-shadow .25s ease;}
        .edu-card:hover{border-color:var(--border3);transform:translateY(-3px);box-shadow:0 12px 40px rgba(0,0,0,0.38);}
        .cert-row{display:flex;align-items:flex-start;gap:9px;font-size:12px;color:var(--t2);line-height:1.55;padding:4px 0;transition:color .18s ease,transform .18s ease;cursor:default;}
        .cert-row:hover{color:var(--t1);transform:translateX(4px);}
        .cert-dot{color:var(--accent);font-size:7px;flex-shrink:0;margin-top:4px;opacity:0.55;transition:opacity .18s ease;}
        .cert-row:hover .cert-dot{opacity:1;}
        @media(max-width:960px){.edu-grid{grid-template-columns:1fr!important;}}
      `}</style>
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 52px" }}>
        <RevealBlock><div className="section-tag">Education</div></RevealBlock>
        <RevealBlock delay={0.06}>
          <h2 style={{ fontSize: "clamp(30px,3.8vw,48px)", fontWeight: 700, color: "var(--t1)", letterSpacing: "-0.03em", lineHeight: 1.06, marginBottom: "52px" }}>Background</h2>
        </RevealBlock>
        <div ref={gridRef} className="edu-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
          <div className="edu-card">
            <div style={{ fontFamily:"var(--font-geist-mono),monospace", fontSize:"9px", color:"var(--t4)", letterSpacing:"0.10em", textTransform:"uppercase", marginBottom:"14px" }}>Degree</div>
            <div style={{ fontSize:"17px", fontWeight:600, color:"var(--t1)", letterSpacing:"-0.015em", marginBottom:"5px" }}>Bachelor of Computer Applications</div>
            <div style={{ fontSize:"12px", color:"var(--t3)", marginBottom:"14px" }}>Moolji Jaitha College, Jalgaon</div>
            <div style={{ fontFamily:"var(--font-geist-mono),monospace", fontSize:"10px", color:"var(--accent)", marginBottom:"16px" }}>2021 – 2024 &nbsp;·&nbsp; CGPA 7.85</div>
            <div style={{ display:"flex", gap:"6px", flexWrap:"wrap" }}>
              {["Data Structures","Database Systems","Web Development"].map(c=>(
                <span key={c} style={{ fontFamily:"var(--font-geist-mono),monospace", fontSize:"9px", color:"var(--t4)", background:"rgba(255,255,255,0.04)", border:"0.5px solid var(--border)", borderRadius:"4px", padding:"3px 8px", letterSpacing:"0.04em" }}>{c}</span>
              ))}
            </div>
          </div>
          <div className="edu-card">
            <div style={{ fontFamily:"var(--font-geist-mono),monospace", fontSize:"9px", color:"var(--t4)", letterSpacing:"0.10em", textTransform:"uppercase", marginBottom:"14px" }}>Certifications</div>
            <div style={{ display:"flex", flexDirection:"column", gap:"2px" }}>
              {CERTS.map(cert=>(
                <div key={cert} className="cert-row">
                  <span className="cert-dot">◆</span>{cert}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
