import dynamic from "next/dynamic";
import Nav from "@/components/Nav";
import HeroSection from "@/components/hero/HeroSection";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import Education from "@/components/sections/Education";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

// WebGL canvases must be client-only — no SSR
const AmbientCanvas = dynamic(
  () => import("@/components/ui/AmbientCanvas"),
  { ssr: false }
);
const SectionsEnvironment = dynamic(
  () => import("@/components/ui/SectionsEnvironment"),
  { ssr: false }
);

export default function Home() {
  return (
    <>
      <AmbientCanvas />
      <SectionsEnvironment />
      <div className="ambient-layer" aria-hidden="true">
        <div className="ambient-blob-a" />
        <div className="ambient-blob-b" />
        <div className="ambient-blob-c" />
      </div>
      <Nav />
      <main>
        <HeroSection />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}