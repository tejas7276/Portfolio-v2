"use client";

export default function Footer() {
  return (
    <footer style={{
      padding: "28px 52px",
      borderTop: "0.5px solid var(--border)",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      position: "relative",
      zIndex: 1,
    }}>
      <style>{`
        .footer-link{font-size:12px;color:var(--t4);transition:color .2s ease;}
        .footer-link:hover{color:var(--t2);}
        @media(max-width:600px){
          footer{flex-direction:column!important;gap:10px;text-align:center;padding:24px!important;}
        }
      `}</style>
      <div style={{ fontSize: "12px", color: "var(--t4)" }}>
        © 2026 Tejas Shinde — Built with care 🪽.
      </div>
      <div style={{ display: "flex", gap: "20px" }}>
        <a href="https://github.com"   target="_blank" rel="noopener" className="footer-link">GitHub</a>
        <a href="https://linkedin.com" target="_blank" rel="noopener" className="footer-link">LinkedIn</a>
      </div>
    </footer>
  );
}
