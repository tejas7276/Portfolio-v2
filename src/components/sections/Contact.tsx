"use client";

import { useRef , useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import RevealBlock from "@/components/ui/RevealBlock";
import emailjs from "@emailjs/browser";

const LINKS = [
  { icon:"@",   label:"tejasshinde7276@email.com",        href:"mailto:tejasshinde7276@email.com" },
  { icon:"in",  label:"linkedin.com/in/tejas-shinde", href:"https://linkedin.com/in/tejas-shinde19"         },
  { icon:"</>", label:"github.com/tejas-shinde",      href:"https://github.com/tejas7276"           },
];

export default function Contact() {
  const [status, setStatus] = useState("");
  const handleSubmit = async () => {
  setStatus("Sending...");

  try {
    await emailjs.send(
      "service_fm14nuq",
      "template_1ltxacs",
      {
        from_name: (
          document.getElementById("f-name") as HTMLInputElement
        ).value,

        from_email: (
          document.getElementById("f-email") as HTMLInputElement
        ).value,

        message: (
          document.getElementById("f-msg") as HTMLTextAreaElement
        ).value,
      },
      "SCB3rqYaH8EDA6RT1"
    );

    setStatus("✅ Message sent successfully!");

    (document.getElementById("f-name") as HTMLInputElement).value = "";
    (document.getElementById("f-email") as HTMLInputElement).value = "";
    (document.getElementById("f-msg") as HTMLTextAreaElement).value = "";
  } catch (error) {
    console.error(error);
    setStatus("❌ Failed to send message");
  }
};

  const linksRef = useRef<HTMLDivElement>(null);
  const formRef  = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const rows = linksRef.current?.querySelectorAll(".clink");
    if (!rows?.length) return;
    gsap.fromTo(rows, { opacity: 0, x: -18 }, {
      opacity: 1, x: 0, duration: 0.65, ease: "expo.out", stagger: 0.09,
      scrollTrigger: { trigger: linksRef.current, start: "top 88%" }
    });
    return () => ScrollTrigger.getAll().filter(t => t.trigger === linksRef.current).forEach(t => t.kill());
  }, { scope: linksRef });

  useGSAP(() => {
    const fields = formRef.current?.querySelectorAll(".form-group");
    if (!fields?.length) return;
    gsap.fromTo(fields, { opacity: 0, y: 16 }, {
      opacity: 1, y: 0, duration: 0.60, ease: "expo.out", stagger: 0.07,
      scrollTrigger: { trigger: formRef.current, start: "top 88%" }
    });
    return () => ScrollTrigger.getAll().filter(t => t.trigger === formRef.current).forEach(t => t.kill());
  }, { scope: formRef });

  return (
    <section id="contact" style={{ padding: "110px 0", borderTop: "0.5px solid var(--border)" }}>
      <style>{`
        .clink{display:flex;align-items:center;gap:14px;padding:14px 0;border-bottom:0.5px solid var(--border);color:var(--t2);font-size:13px;transition:color .2s ease,padding-left .22s ease;}
        .clink:last-child{border-bottom:none;}
        .clink:hover{color:var(--t1);padding-left:8px;}
        .clink-icon{width:36px;height:36px;background:rgba(13,13,13,0.72);backdrop-filter:blur(8px);border:0.5px solid var(--border);border-radius:8px;display:flex;align-items:center;justify-content:center;font-family:var(--font-geist-mono),monospace;font-size:11px;flex-shrink:0;transition:border-color .2s ease;}
        .clink:hover .clink-icon{border-color:var(--border3);}
        .clink-arrow{font-size:10px;color:var(--t4);margin-left:auto;transition:transform .2s ease,color .2s ease;}
        .clink:hover .clink-arrow{transform:translate(2px,-2px);color:var(--accent);}
        .form-field{width:100%;background:rgba(13,13,13,0.72);backdrop-filter:blur(8px);border:0.5px solid var(--border);border-radius:8px;padding:12px 14px;font-family:var(--font-geist-sans),system-ui,sans-serif;font-size:13px;color:var(--t1);outline:none;transition:border-color .2s ease,box-shadow .2s ease;}
        .form-field::placeholder{color:var(--t4);}
        .form-label{font-family:var(--font-geist-mono),monospace;font-size:9px;color:var(--t4);letter-spacing:0.10em;text-transform:uppercase;display:block;margin-bottom:8px;}
        .submit-btn{width:100%;background:rgba(245,245,245,0.96);color:#000;font-family:var(--font-geist-sans),system-ui,sans-serif;font-size:13px;font-weight:600;padding:13px;border-radius:8px;border:none;cursor:pointer;letter-spacing:-0.01em;transition:background .2s ease,transform .18s ease,box-shadow .2s ease;}
        .submit-btn:hover{background:#ffffff;transform:translateY(-1px);box-shadow:0 8px 28px rgba(0,0,0,0.32);}
        .submit-btn:active{transform:translateY(0);}
        @media(max-width:960px){.contact-grid{grid-template-columns:1fr!important;gap:44px!important;}}
      `}</style>
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 52px" }}>
        <RevealBlock><div className="section-tag">Contact</div></RevealBlock>
        <RevealBlock delay={0.06}>
          <h2 style={{ fontSize: "clamp(30px,3.8vw,48px)", fontWeight: 700, color: "var(--t1)", letterSpacing: "-0.03em", lineHeight: 1.06, marginBottom: "8px" }}>Let&apos;s talk</h2>
        </RevealBlock>
        <RevealBlock delay={0.12}>
          <p style={{ fontSize: "15px", color: "var(--t2)", lineHeight: 1.7, maxWidth: "520px", marginBottom: "52px" }}>
            Open to backend roles, internships, and interesting problems. Response within 24 hours.
          </p>
        </RevealBlock>
        <div className="contact-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "88px", alignItems: "start" }}>
          <div>
            <RevealBlock delay={0.06}>
              <p style={{ fontSize: "14px", color: "var(--t2)", lineHeight: 1.78, marginBottom: "36px" }}>
                If you&apos;re hiring backend engineers or working on something interesting, reach out directly. I respond to every message.
              </p>
            </RevealBlock>
            <div ref={linksRef}>
              {LINKS.map(({ icon, label, href }) => (
                <a key={href} href={href} target={href.startsWith("mailto") ? undefined : "_blank"} rel="noopener" className="clink">
                  <div className="clink-icon">{icon}</div>
                  <span style={{ flex: 1 }}>{label}</span>
                  <span className="clink-arrow">↗</span>
                </a>
              ))}
            </div>
          </div>
          <div ref={formRef}>
            {[
              { id:"f-name",  label:"Name",    type:"text",  ph:"Your name"      },
              { id:"f-email", label:"Email",   type:"email", ph:"your@email.com" },
            ].map(({ id, label, type, ph }) => (
              <div key={id} className="form-group" style={{ marginBottom: "14px" }}>
                <label htmlFor={id} className="form-label">{label}</label>
                <input type={type} id={id} placeholder={ph} className="form-field" />
              </div>
            ))}
            <div className="form-group" style={{ marginBottom: "14px" }}>
              <label htmlFor="f-msg" className="form-label">Message</label>
              <textarea id="f-msg" placeholder="What are you working on?" className="form-field" style={{ height: "116px", resize: "none" }} />
            </div>
            <div className="form-group">
                <button
                  type="button"
                  className="submit-btn"
                  onClick={handleSubmit}
                >
                  Send Message
                </button>

                {status && (
                  <p
                    style={{
                      marginTop: "12px",
                      fontSize: "13px",
                      color: "var(--t2)",
                    }}
                  >
                    {status}
                  </p>
                )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
