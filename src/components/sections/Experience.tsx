"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import RevealBlock from "@/components/ui/RevealBlock";

const EXP = [
  {
    period:"Dec 2025 – Mar 2026", type:"Backend Internship · Remote",
    role:"Backend Developer Intern", company:"WhatBytes",
    bullets:[
      "Built the full API layer for a real-estate investor onboarding platform — 15+ endpoints covering registration, KYC document submission, and a 3-stage verification flow.",
      "Implemented OTP-based login, JWT token issuance and refresh, and RBAC across investor and admin roles — the entire auth system from scratch.",
      "Introduced structured error handling across all endpoints, eliminating a category of integration bugs surfacing in every sprint review.",
      "Diagnosed and fixed 5+ live API defects in production, restoring data consistency across critical endpoints.",
    ],
    pills:["Django REST","JWT","RBAC","PostgreSQL","OTP Auth"],
  },
  {
    period:"May 2025 – Aug 2025", type:"Data Analytics · On-site",
    role:"Data Analyst, PEBC", company:"KPMG Pune",
    bullets:[
      "Automated four recurring cross-team reports using SQL and Python — eliminated weekly manual spreadsheet work across multiple teams.",
      "Wrote complex multi-table joins and aggregations, maintaining data accuracy as source schemas changed.",
    ],
    pills:["SQL","Python","Report Automation","Data Validation"],
  },
  {
    period:"Jan 2024 – Mar 2024", type:"Software Internship · Remote",
    role:"Software Intern", company:"Heuristic Technopark",
    bullets:[
      "Developed and shipped multiple Django application pages independently — routing, ORM queries, and view logic on each feature.",
      "Connected Bootstrap frontend templates to Django views, ensuring data flowed correctly from backend to UI.",
    ],
    pills:["Django","Python","Bootstrap","ORM"],
  },
];

export default function Experience() {
  const listRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const rows = listRef.current?.querySelectorAll(".exp-row");
    if (!rows?.length) return;
    rows.forEach((row, i) => {
      gsap.fromTo(row,
        { opacity: 0, y: 32 },
        { opacity: 1, y: 0, duration: 0.72, ease: "expo.out", delay: i * 0.06,
          scrollTrigger: { trigger: row, start: "top 88%" },
          onComplete() {
            const bullets = row.querySelectorAll(".exp-bullet");
            gsap.fromTo(bullets, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45, ease: "expo.out", stagger: 0.05, delay: 0.05 });
            const pills = row.querySelectorAll(".exp-pill");
            gsap.fromTo(pills, { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.38, ease: "expo.out", stagger: 0.04, delay: 0.18 });
          }
        }
      );
    });
    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, { scope: listRef });

  return (
    <section id="experience" style={{ padding: "110px 0", borderTop: "0.5px solid var(--border)" }}>
      <style>{`
        .exp-row{display:grid;grid-template-columns:220px 1fr;gap:48px;padding:36px 16px;border-radius:10px;margin:0 -16px;transition:background .22s ease;}
        .exp-row:hover{background:rgba(255,255,255,0.018);}
        .exp-border-top{border-top:0.5px solid var(--border);}
        .exp-border-bot{border-bottom:0.5px solid var(--border);}
        .exp-pill{font-family:var(--font-geist-mono),monospace;font-size:9px;color:var(--t4);background:rgba(13,13,13,0.72);border:0.5px solid var(--border);border-radius:4px;padding:3px 9px;letter-spacing:0.04em;transition:border-color .18s ease,color .18s ease;cursor:default;}
        .exp-pill:hover{border-color:var(--border3);color:var(--t2);}
        .exp-arrow{position:absolute;left:0;top:4px;color:var(--t4);font-size:10px;transition:color .2s ease,transform .2s ease;}
        .exp-bullet:hover .exp-arrow{color:var(--accent);transform:translateX(3px);}
        @media(max-width:960px){.exp-row{grid-template-columns:1fr!important;gap:10px!important;padding:28px 0!important;margin:0!important;}}
      `}</style>
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 52px" }}>
        <RevealBlock><div className="section-tag">Experience</div></RevealBlock>
        <RevealBlock delay={0.06}>
          <h2 style={{ fontSize: "clamp(30px,3.8vw,48px)", fontWeight: 700, color: "var(--t1)", letterSpacing: "-0.03em", lineHeight: 1.06, marginBottom: "52px" }}>
            Where I&apos;ve shipped<br />real work
          </h2>
        </RevealBlock>
        <div ref={listRef}>
          {EXP.map((exp, i) => (
            <div key={exp.company} className={`exp-row ${i===0?"exp-border-top":""} exp-border-bot`}>
              <div>
                <div style={{ fontFamily: "var(--font-geist-mono),monospace", fontSize: "10px", color: "var(--t4)", letterSpacing: "0.04em", lineHeight: 1.6, marginBottom: "4px" }}>{exp.period}</div>
                <div style={{ fontSize: "11px", color: "var(--t4)", fontStyle: "italic" }}>{exp.type}</div>
              </div>
              <div>
                <div style={{ fontSize: "19px", fontWeight: 600, color: "var(--t1)", letterSpacing: "-0.015em", marginBottom: "3px" }}>{exp.role}</div>
                <div style={{ fontFamily: "var(--font-geist-mono),monospace", fontSize: "11px", color: "var(--accent)", fontWeight: 500, letterSpacing: "0.04em", marginBottom: "18px" }}>{exp.company}</div>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                  {exp.bullets.map(b => (
                    <li key={b} className="exp-bullet" style={{ fontSize: "14px", color: "var(--t2)", lineHeight: 1.68, paddingLeft: "18px", position: "relative" }}>
                      <span className="exp-arrow">→</span>{b}
                    </li>
                  ))}
                </ul>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "16px" }}>
                  {exp.pills.map(p => <span key={p} className="exp-pill">{p}</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
