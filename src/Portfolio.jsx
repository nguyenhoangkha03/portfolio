import { Component, lazy, Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ThemeProvider } from "./contexts/ThemeContext";
import { JourneyProvider, useJourney } from "./contexts/JourneyContext";
import Navigation from "./components/common/Navigation";
import Footer from "./components/common/Footer";
import StudioTour from "./components/sections/StudioTour";
import Hero from "./components/sections/Hero";
import About from "./components/sections/About";
import Projects from "./components/sections/Projects";
import Experience from "./components/sections/Experience";
import Contact from "./components/sections/Contact";
import { useSwarmTour } from "./effects/swarm/useSwarmTour";
import "./editorial.css";

const SpatialScene = lazy(() => import("./components/three/SpatialScene"));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onUnavailable();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function PortfolioContent() {
  const { t, i18n } = useTranslation();
  const vi = i18n.resolvedLanguage === "vi";
  const { activeSection, quality, reducedMotion } = useJourney();
  const [studio, setStudio] = useState(false);
  const [studioState, setStudioState] = useState("idle");
  const swarm = useSwarmTour(reducedMotion, i18n.resolvedLanguage);

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === hash && window.scrollY === 0) {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="portfolio editorial" data-chapter={activeSection} data-quality={quality} data-studio={studio} data-ready>
      <a className="skip-nav" href="#main-content">{t("kael.skip")}</a>
      <div className="read-progress" aria-hidden="true" />
      {studio && (
        <div className="scene-backdrop studio-backdrop" aria-hidden="true">
          {studioState === "error" && <div className="scene-fallback"><span /><span /><span /><i /></div>}
          <SceneBoundary onUnavailable={() => setStudioState("error")}>
            <Suspense fallback={null}>
              <SpatialScene onReady={() => setStudioState("ready")} onProgress={ignoreProgress} onUnavailable={() => setStudioState("error")} />
            </Suspense>
          </SceneBoundary>
          <div className="scene-vignette" />
        </div>
      )}
      <Navigation />
      <main id="main-content" tabIndex={-1} ref={swarm.root} data-swarm-preparing={swarm.preparing || undefined}>
        <Hero onTour={swarm.enabled ? swarm.start : undefined} />
        <Projects />
        <About />
        <Experience />
        <Contact />
        <section id="studio" className="section-shell editorial-studio" data-scene-step="1" aria-labelledby="studio-entry-title">
          <div className="section-rule" data-swarm="line"><span className="eyebrow">Studio 3D</span></div>
          <h2 id="studio-entry-title" data-swarm="text">{t("kael.studioTitle")}</h2>
          <p>{vi ? "Khám phá bàn làm việc, tường dự án và góc đọc sách." : "Explore the desk, project wall, and reading corner."}</p>
          <button className="button button-primary" type="button" data-swarm="box" onClick={() => {
            setStudioState(studio ? "idle" : "loading");
            setStudio(!studio);
          }}>{studio ? (vi ? "Đóng studio" : "Close studio") : t("kael.enterStudio")}</button>
          {studioState === "loading" && <p role="status">{t("kael.loadingStudio")}</p>}
          {studioState === "error" && <p role="status">{vi ? "Studio 3D gặp lỗi tải. Xem nội dung các điểm dừng bên dưới." : "The 3D room could not load. Explore the studio notes below."}</p>}
          {studio && <StudioTour />}
        </section>
      </main>
      <Footer />
      {swarm.controls}
    </div>
  );
}

function ignoreProgress() {}

export default function Portfolio() {
  return <ThemeProvider><JourneyProvider><PortfolioContent /></JourneyProvider></ThemeProvider>;
}
