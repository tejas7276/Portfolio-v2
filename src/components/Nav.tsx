"use client";

import { useEffect, useRef, useState } from "react";

const LINKS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();

    const target = document.querySelector(href);

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <nav
      ref={navRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 40px",
        height: "58px",
        transition: "background 0.35s ease, border-bottom 0.35s ease",
        background: scrolled ? "rgba(7,7,7,0.82)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled
          ? "0.5px solid rgba(255,255,255,0.06)"
          : "0.5px solid transparent",
      }}
    >
      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          });
        }}
        style={{
          fontSize: "15px",
          fontWeight: 700,
          color: "var(--t1)",
          letterSpacing: "-0.02em",
        }}
      >
        Tejas<span style={{ color: "var(--accent)" }}>.</span>
      </a>

      <ul
        className="nav-links-list"
        style={{
          display: "flex",
          gap: "28px",
          listStyle: "none",
        }}
      >
        {LINKS.map(({ label, href }) => (
          <li key={href}>
            <a
              href={href}
              className="nav-link"
              onClick={(e) => handleClick(e, href)}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>

      <a
        href="#contact"
        className="nav-cta"
        onClick={(e) => handleClick(e, "#contact")}
      >
        Get in touch
      </a>
    </nav>
  );
}