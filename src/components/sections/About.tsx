"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import RevealBlock from "@/components/ui/RevealBlock";

const INFO = [
  { label: "Status",   value: <span style={{display:"inline-flex",alignItems:"center",gap:"8px"}}><span className="status-dot-about"/>Open to opportunities</span> },
  { label: "Location", value: "Pune, Maharashtra, India" },
  { label: "Phone",    value: "+91 72760 20749" },
  { label: "Links",    value: <span style={{display:"flex",gap:"14px"}}><a href="https://github.com/tejas7276" target="_blank" rel="noopener" className="link-swipe" style={{color:"var(--accent)"}}>GitHub ↗</a><a href="https://linkedin.com/in/tejas-shinde19" target="_blank" rel="noopener" className="link-swipe" style={{color:"var(--accent)"}}>LinkedIn ↗</a></span> },
];

export default function About() {
  const cardsRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const cards = cardsRef.current?.querySelectorAll(".info-card");
    if (!cards?.length) return;
    gsap.fromTo(cards,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.65, ease: "expo.out", stagger: 0.08,
        scrollTrigger: { trigger: cardsRef.current, start: "top 86%" } }
    );
    return () => ScrollTrigger.getAll().filter(t => t.trigger === cardsRef.current).forEach(t => t.kill());
  }, { scope: cardsRef });

  return (
    <section id="about" style={{ padding: "110px 0", borderTop: "0.5px solid var(--border)" }}>
      <style>{`
        @keyframes pulseDot{0%,100%{opacity:1;box-shadow:0 0 6px rgba(34,197,94,0.55);}50%{opacity:0.4;box-shadow:0 0 2px rgba(34,197,94,0.2);}}
        .status-dot-about{width:6px;height:6px;border-radius:50%;background:#22c55e;display:inline-block;box-shadow:0 0 6px rgba(34,197,94,0.55);animation:pulseDot 2.6s ease-in-out infinite;}
        .info-card{background:rgba(13,13,13,0.72);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:0.5px solid var(--border);border-radius:11px;padding:17px 21px;transition:border-color .22s ease,transform .22s ease,box-shadow .22s ease;}
        .info-card:hover{border-color:var(--border3);transform:translateY(-2px);box-shadow:0 8px 28px rgba(0,0,0,0.32);}
        @media(max-width:960px){.about-grid{grid-template-columns:1fr!important;gap:36px!important;}}
      `}</style>
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 52px" }}>
        <RevealBlock><div className="section-tag">About</div></RevealBlock>
        <RevealBlock delay={0.06}>
          <h2 style={{ fontSize: "clamp(30px,3.8vw,48px)", fontWeight: 700, color: "var(--t1)", letterSpacing: "-0.03em", lineHeight: 1.06, marginBottom: "16px" }}>
            The person<br />behind the code.
          </h2>
        </RevealBlock>
        <div className="about-grid" style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "72px", alignItems: "start", marginTop: "52px" }}>
          <RevealBlock delay={0.12}>
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {[
                <>I&apos;m a backend developer who cares about <strong style={{color:"var(--t1)",fontWeight:600}}>correctness</strong>. Not just code that runs — code that handles edge cases, validates inputs properly, and fails gracefully. That instinct comes from debugging live production defects where data consistency was already broken.</>,
                <>My stack is Java and Spring Boot for heavier systems, Python and Django when speed of iteration matters. I&apos;ve worked with RabbitMQ to decouple services, built JWT auth from scratch, and containerised full stacks with Docker. I have enough React to ship frontend features without waiting on someone else.</>,
                <>At KPMG I automated four recurring cross-team reports — not because it was required, but because I hated watching people do the same manual work every week. That&apos;s the kind of engineer I am: I notice inefficiency and fix it.</>,
              ].map((p, i) => (
                <p key={i} style={{ fontSize: "15px", color: "var(--t2)", lineHeight: 1.82 }}>{p}</p>
              ))}
            </div>
          </RevealBlock>
          <div ref={cardsRef} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {INFO.map(({ label, value }) => (
              <div key={label} className="info-card">
                <div style={{ fontFamily: "var(--font-geist-mono),monospace", fontSize: "9px", color: "var(--t4)", letterSpacing: "0.10em", textTransform: "uppercase", marginBottom: "6px" }}>{label}</div>
                <div style={{ fontSize: "13px", color: "var(--t2)", fontWeight: 500 }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
