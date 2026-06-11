"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import RevealBlock from "@/components/ui/RevealBlock";

const GROUPS = [
  { label: "Core Backend",      items: [{ n:"Java",primary:true},{n:"Spring Boot",primary:true},{n:"Python",primary:true},{n:"Django REST Framework",primary:true},{n:"Hibernate / ORM",primary:false},{n:"JUnit",primary:false}] },
  { label: "Databases",         items: [{ n:"PostgreSQL",primary:true},{n:"MySQL",primary:true},{n:"Relational Schema Design",primary:false},{n:"Complex Joins & Aggregations",primary:false},{n:"Indexed Query Design",primary:false}] },
  { label: "Infrastructure",    items: [{ n:"Docker & Docker Compose",primary:true},{n:"RabbitMQ",primary:true},{n:"GitHub Actions / CI-CD",primary:true},{n:"JWT Auth & RBAC",primary:false},{n:"Swagger / Postman",primary:false}] },
  { label: "Frontend & Concepts",items:[{ n:"React",primary:true},{n:"Angular",primary:false},{n:"JavaScript / HTML / CSS",primary:false},{n:"Agile / SDLC",primary:false},{n:"DSA & OOP",primary:false},{n:"Microservices",primary:false}] },
];

export default function Skills() {
  const gridRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const cards = gridRef.current?.querySelectorAll(".skill-card");
    if (!cards?.length) return;
    gsap.fromTo(cards,
      { opacity: 0, y: 28, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.70, ease: "expo.out", stagger: 0.07,
        scrollTrigger: { trigger: gridRef.current, start: "top 84%" },
        onComplete() {
          cards.forEach(card => {
            const rows = card.querySelectorAll(".skill-row");
            gsap.fromTo(rows, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.45, ease: "expo.out", stagger: 0.04 });
          });
        }
      }
    );
    return () => ScrollTrigger.getAll().filter(t => t.trigger === gridRef.current).forEach(t => t.kill());
  }, { scope: gridRef });

  return (
    <section id="skills" style={{ padding: "110px 0", borderTop: "0.5px solid var(--border)" }}>
      <style>{`
        .skill-card{background:rgba(13,13,13,0.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:0.5px solid var(--border);border-radius:14px;padding:26px 24px 28px;height:100%;transition:border-color .25s ease,transform .25s ease,box-shadow .25s ease;}
        .skill-card:hover{border-color:var(--border3);transform:translateY(-3px);box-shadow:0 12px 40px rgba(0,0,0,0.38);}
        .skill-row{display:flex;align-items:center;gap:9px;padding:3px 0;transition:color .18s ease,transform .18s ease;cursor:default;}
        .skill-row:hover{color:var(--t1)!important;transform:translateX(4px);}
        .skill-dot{width:3px;height:3px;border-radius:50%;flex-shrink:0;transition:transform .18s ease;}
        .skill-row:hover .skill-dot{transform:scale(1.8);}
        @media(max-width:960px){.skills-grid{grid-template-columns:repeat(2,1fr)!important;}}
      `}</style>
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 52px" }}>
        <RevealBlock><div className="section-tag">Tech Stack</div></RevealBlock>
        <RevealBlock delay={0.06}>
          <h2 style={{ fontSize: "clamp(30px,3.8vw,48px)", fontWeight: 700, color: "var(--t1)", letterSpacing: "-0.03em", lineHeight: 1.06, marginBottom: "8px" }}>What I build with</h2>
        </RevealBlock>
        <RevealBlock delay={0.12}>
          <p style={{ fontSize: "15px", color: "var(--t2)", lineHeight: 1.7, maxWidth: "520px", marginBottom: "52px" }}>
            Focused on the backend. Comfortable across the full stack.
          </p>
        </RevealBlock>
        <div ref={gridRef} className="skills-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "14px" }}>
          {GROUPS.map(group => (
            <div key={group.label} className="skill-card">
              <div style={{ fontFamily: "var(--font-geist-mono),monospace", fontSize: "9px", color: "var(--accent)", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "20px" }}>{group.label}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                {group.items.map(item => (
                  <div key={item.n} className="skill-row" style={{ fontSize: "13px", color: item.primary ? "var(--t2)" : "var(--t3)", fontWeight: item.primary ? 500 : 400 }}>
                    <span className="skill-dot" style={{ background: item.primary ? "var(--accent)" : "currentColor", opacity: item.primary ? 0.65 : 0.30 }} />
                    {item.n}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
