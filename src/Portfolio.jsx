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

const SpatialScene = lazy(() => import("./components/three/SpatialScene"));
class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    delete document.documentElement.dataset.webgl;
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function PortfolioContent() {
  const { t } = useTranslation();
  const { activeSection, quality } = useJourney();
  const [sceneReady, setSceneReady] = useState(false);
  useEffect(() => {
    // Let the meaningful HTML paint before parsing and compiling WebGL.
    const start = () => setSceneReady(true);
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(start, { timeout: 1500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(start, 250);
    return () => clearTimeout(id);
  }, []);
  return (
    <div
      className="portfolio"
      data-chapter={activeSection}
      data-quality={quality}
    >
      <a className="skip-nav" href="#main-content">
        {t("kael.skip")}
      </a>
      <div className="read-progress" aria-hidden="true" />
      <div className="scene-backdrop" aria-hidden="true">
        <div className="scene-halo" />
        <div className="scene-grid" />
        <div className="scene-fallback">
          <span />
          <span />
          <span />
          <i />
        </div>
        {sceneReady && (
          <SceneBoundary>
            <Suspense fallback={null}>
              <SpatialScene />
            </Suspense>
          </SceneBoundary>
        )}
        <div className="scene-vignette" />
      </div>
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <StudioTour />
        <About />
        <Projects />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
export default function Portfolio() {
  return (
    <ThemeProvider>
      <JourneyProvider>
        <PortfolioContent />
      </JourneyProvider>
    </ThemeProvider>
  );
}
