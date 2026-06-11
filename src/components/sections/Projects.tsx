"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import RevealBlock from "@/components/ui/RevealBlock";

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="tech-pill">{children}</span>
  );
}

export default function Projects() {
  const vCard  = useRef<HTMLDivElement>(null);
  const sCards = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = vCard.current;
    if (!el) return;
    gsap.fromTo(el, { opacity: 0, y: 40 }, {
      opacity: 1, y: 0, duration: 0.85, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 86%" },
      onComplete() {
        gsap.fromTo(el.querySelectorAll(".stat-val"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.55, ease: "expo.out", stagger: 0.07, delay: 0.1 });
        gsap.fromTo(el.querySelectorAll(".tech-pill"), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, ease: "expo.out", stagger: 0.03, delay: 0.22 });
      }
    });
    return () => ScrollTrigger.getAll().filter(t => t.trigger === el).forEach(t => t.kill());
  }, { scope: vCard });

  useGSAP(() => {
    const cards = sCards.current?.querySelectorAll(".sec-card");
    if (!cards?.length) return;
    gsap.fromTo(cards, { opacity: 0, y: 28 }, {
      opacity: 1, y: 0, duration: 0.65, ease: "expo.out", stagger: 0.08,
      scrollTrigger: { trigger: sCards.current, start: "top 88%" }
    });
    return () => ScrollTrigger.getAll().filter(t => t.trigger === sCards.current).forEach(t => t.kill());
  }, { scope: sCards });

  return (
    <section id="projects" style={{ padding: "110px 0", borderTop: "0.5px solid var(--border)" }}>
      <style>{`
        .velora-card{background:rgba(13,13,13,0.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:0.5px solid var(--border);border-radius:20px;overflow:hidden;margin-bottom:20px;position:relative;transition:border-color .3s ease,box-shadow .3s ease;}
        .velora-card:hover{border-color:rgba(74,158,255,0.22);box-shadow:0 20px 60px rgba(0,0,0,0.45);}
        .velora-accent{position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(to right,transparent 0%,rgba(74,158,255,0.35) 30%,rgba(74,158,255,0.6) 50%,rgba(74,158,255,0.35) 70%,transparent 100%);}
        .stat-block{padding:28px 40px;transition:background .22s ease;}
        .stat-block:hover{background:rgba(74,158,255,0.03);}
        .insight-block{background:rgba(255,255,255,0.025);border:0.5px solid var(--border);border-left:2px solid var(--accent);border-radius:0 8px 8px 0;padding:18px 20px;margin:20px 0;transition:border-left-color .2s ease;}
        .insight-block:hover{border-left-color:rgba(74,158,255,0.8);}
        .sec-card{background:rgba(13,13,13,0.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:0.5px solid var(--border);border-radius:14px;padding:28px;display:flex;flex-direction:column;gap:12px;height:100%;transition:border-color .25s ease,transform .25s ease,box-shadow .28s ease;}
        .sec-card:hover{border-color:var(--border3);transform:translateY(-4px);box-shadow:0 16px 48px rgba(0,0,0,0.42);}
        .proj-link{font-size:12px;font-weight:600;padding:8px 18px;border-radius:6px;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;transition:transform .18s ease,box-shadow .18s ease,background .18s ease;}
        .proj-link:hover{transform:translateY(-1px);box-shadow:0 4px 16px rgba(0,0,0,0.3);}
        @media(max-width:960px){.velora-inner{grid-template-columns:1fr!important;}.velora-stats{grid-template-columns:1fr 1fr!important;}.velora-arch{display:none!important;}.proj-sec-grid{grid-template-columns:1fr!important;}}
      `}</style>
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 52px" }}>
        <RevealBlock><div className="section-tag">Projects</div></RevealBlock>
        <RevealBlock delay={0.06}>
          <h2 style={{ fontSize: "clamp(30px,3.8vw,48px)", fontWeight: 700, color: "var(--t1)", letterSpacing: "-0.03em", lineHeight: 1.06, marginBottom: "8px" }}>Things I&apos;ve built</h2>
        </RevealBlock>
        <RevealBlock delay={0.12}>
          <p style={{ fontSize: "15px", color: "var(--t2)", lineHeight: 1.7, maxWidth: "520px", marginBottom: "52px" }}>
            Not demos. Real systems with real architecture decisions.
          </p>
        </RevealBlock>

        {/* Velora featured card */}
        <div ref={vCard} className="velora-card">
          <div className="velora-accent" />
          <div className="velora-inner" style={{ display: "grid", gridTemplateColumns: "1fr 340px" }}>
            <div>
              <div style={{ padding: "44px 52px 36px", borderBottom: "0.5px solid var(--border)" }}>
                <div style={{ display:"inline-block", fontFamily:"var(--font-geist-mono),monospace", fontSize:"9px", color:"var(--accent)", background:"rgba(74,158,255,0.08)", border:"0.5px solid rgba(74,158,255,0.2)", borderRadius:"4px", padding:"4px 10px", letterSpacing:"0.10em", textTransform:"uppercase", marginBottom:"16px" }}>Featured Project</div>
                <div style={{ fontSize:"clamp(34px,4.5vw,56px)", fontWeight:800, color:"var(--t1)", letterSpacing:"-0.04em", lineHeight:0.95, marginBottom:"8px" }}>Velora</div>
                <div style={{ fontSize:"13px", color:"var(--t3)", fontStyle:"italic", marginBottom:"0" }}>Job Application Platform with Async AI Fit Scoring</div>
              </div>
              <div className="velora-stats" style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", borderBottom:"0.5px solid var(--border)" }}>
                {[{ v:"<200ms", l:"API response" },{ v:"Async", l:"LLM scoring" },{ v:"4", l:"Core entities" }].map(({v,l},i,arr)=>(
                  <div key={l} className="stat-block" style={{ borderRight:i<arr.length-1?"0.5px solid var(--border)":"none" }}>
                    <div className="stat-val" style={{ fontFamily:"var(--font-geist-mono),monospace", fontSize:"clamp(20px,3vw,32px)", fontWeight:500, color:"var(--t1)", letterSpacing:"-0.03em", lineHeight:1, marginBottom:"5px" }}>{v}</div>
                    <div style={{ fontSize:"11px", color:"var(--t3)" }}>{l}</div>
                  </div>
                ))}
              </div>
              <div style={{ padding:"36px 52px 44px" }}>
                <p style={{ fontSize:"14px", color:"var(--t2)", lineHeight:1.78, marginBottom:"16px" }}>
                  LLM scoring APIs are slow — 3 to 8 seconds per call. Blocking the submission response on scoring kills UX.
                </p>
                <div className="insight-block">
                  <p style={{ fontSize:"13px", color:"var(--t2)", lineHeight:1.72, fontStyle:"italic" }}>
                    &ldquo;I decoupled scoring from submission using RabbitMQ. The API responds in quick succession. The scoring service reads from the queue asynchronously, calls Groq LLM, and writes results back to PostgreSQL. The user never waits.&rdquo;
                  </p>
                </div>
                <div style={{ display:"flex", gap:"6px", flexWrap:"wrap", marginTop:"20px", marginBottom:"24px" }}>
                  {["Spring Boot","React","RabbitMQ","PostgreSQL","Docker Compose","Groq LLM API","GitHub Actions","JWT"].map(t=><Pill key={t}>{t}</Pill>)}
                </div>
                <div style={{ display:"flex", gap:"10px" }}>
                  <a href="https://velora-frontend-xi.vercel.app/" className="proj-link" style={{ background:"var(--t1)", color:"#000" }}>Live Demo ↗</a>
                  <a href="https://github.com/tejas7276/velora-backend " className="proj-link" style={{ border:"0.5px solid var(--border2)", color:"var(--t2)" }}>GitHub ↗</a>
                </div>
              </div>
            </div>
            <div className="velora-arch" style={{ background:"rgba(8,8,8,0.6)", borderLeft:"0.5px solid var(--border)", padding:"32px", display:"flex", flexDirection:"column", gap:"8px" }}>
              <div style={{ fontFamily:"var(--font-geist-mono),monospace", fontSize:"8px", color:"var(--t4)", letterSpacing:"0.14em", textTransform:"uppercase", marginBottom:"8px" }}>Architecture</div>
              {[
                { n:"React Frontend",    d:"Job browse · Application flow", h:false },
                { n:"↓ HTTPS",           d:"",                               h:false, connector:true },
                { n:"Spring Boot API",   d:"JWT · REST · Quick response",   h:true  },
                { n:"↓ sync + async",    d:"",                               h:false, connector:true },
                { n:"PostgreSQL",        d:"4-entity schema",                h:false },
                { n:"RabbitMQ",          d:"Async score queue",              h:true  },
                { n:"↓ consumer",        d:"",                               h:false, connector:true },
                { n:"Groq LLM Service",  d:"Fit score · writes to DB",       h:true  },
              ].map((node) => (
                node.connector
                  ? <div key={node.n} style={{ fontSize:"9px", color:"var(--t4)", paddingLeft:"14px", fontFamily:"var(--font-geist-mono),monospace" }}>{node.n}</div>
                  : <div key={node.n} style={{ background:node.h?"rgba(74,158,255,0.05)":"rgba(255,255,255,0.03)", border:`0.5px solid ${node.h?"rgba(74,158,255,0.28)":"var(--border)"}`, borderRadius:"7px", padding:"9px 12px" }}>
                      <div style={{ fontSize:"11px", fontWeight:600, color:node.h?"var(--accent)":"var(--t2)", marginBottom:"2px" }}>{node.n}</div>
                      {node.d && <div style={{ fontFamily:"var(--font-geist-mono),monospace", fontSize:"9px", color:"var(--t4)" }}>{node.d}</div>}
                    </div>
              ))}
            </div>
          </div>
        </div>

        {/* Secondary cards */}
        <div ref={sCards} className="proj-sec-grid" style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"14px" }}>
          <div className="sec-card">
            <div style={{ fontSize:"19px", fontWeight:700, color:"var(--t1)", letterSpacing:"-0.02em" }}>SAMSTRACK</div>
            <p style={{ fontSize:"13px", color:"var(--t2)", lineHeight:1.68, flex:1 }}>Role-based student attendance system. Spring Security enforces access boundaries per role. Handles duplicate marking prevention and date-range filtering at the service layer.</p>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", gap:"5px", flexWrap:"wrap" }}>
                {["Spring Boot","Angular","MySQL","Spring Security"].map(t=><Pill key={t}>{t}</Pill>)}
              </div>
              <a href="https://github.com/tejas7276/SAMSTRACK" style={{ fontSize:"11px", color:"var(--t3)", border:"0.5px solid var(--border)", borderRadius:"5px", padding:"5px 12px", transition:"all .2s ease", marginLeft:"12px" }}>GitHub ↗</a>
            </div>
          </div>
          <div className="sec-card">
            <div style={{ fontSize:"19px", fontWeight:700, color:"var(--t1)", letterSpacing:"-0.02em" }}>
              CrimeSentinel
            </div>

            <p style={{ fontSize:"13px", color:"var(--t2)", lineHeight:1.68, flex:1 }}>
              AI-powered crime investigation and complaint management platform with JWT authentication,
              case tracking, officer assignment, evidence management, OpenStreetMap integration,
              audit trails and Groq AI assistance.
            </p>

            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", gap:"5px", flexWrap:"wrap" }}>
                {["Spring Boot","Angular","MySQL","JWT","Groq AI","OpenStreetMap"].map(t =>
                  <Pill key={t}>{t}</Pill>
                )}
              </div>

              <a href="#" style={{ fontSize:"11px", color:"var(--t3)", border:"0.5px solid var(--border)", borderRadius:"5px", padding:"5px 12px" }}>
                GitHub ↗
              </a>
            </div>
          </div>

          <div className="sec-card">
            <div style={{ fontSize:"19px", fontWeight:700, color:"var(--t1)", letterSpacing:"-0.02em" }}>
              Drift Kicks
            </div>

            <p style={{ fontSize:"13px", color:"var(--t2)", lineHeight:1.68, flex:1 }}>
              Full-stack eCommerce shoe store built with Django featuring authentication,
              product catalog, shopping cart, Razorpay payments, checkout workflow,
              order management and responsive UI.
            </p>

            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div style={{ display:"flex", gap:"5px", flexWrap:"wrap" }}>
                {["Django","Python","MySQL","Razorpay","Bootstrap","JavaScript"].map(t =>
                  <Pill key={t}>{t}</Pill>
                )}
              </div>

              <a href="https://github.com/tejas7276/Drift-Kicks" style={{ fontSize:"11px", color:"var(--t3)", border:"0.5px solid var(--border)", borderRadius:"5px", padding:"5px 12px" }}>
                GitHub ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
