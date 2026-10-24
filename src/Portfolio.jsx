import { Component, lazy, Suspense, useCallback, useEffect, useState } from "react";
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
    this.props.onUnavailable();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function PortfolioContent() {
  const { t } = useTranslation();
  const { activeSection, quality } = useJourney();
  const [pageReady, setPageReady] = useState(false);
  const [showFallback, setShowFallback] = useState(false);
  const [progress, setProgress] = useState(0);
  const [slowLoad, setSlowLoad] = useState(false);
  const revealPage = useCallback(() => {
    setShowFallback(false);
    setPageReady(true);
  }, []);
  const revealFallback = useCallback(() => {
    setShowFallback(true);
    setPageReady(true);
  }, []);
  const updateProgress = useCallback((value) => {
    setProgress((previous) => Math.max(previous, Math.min(99, Math.round(value))));
  }, []);
  useEffect(() => {
    if (pageReady) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timeout = setTimeout(() => setSlowLoad(true), 15000);
    return () => {
      document.body.style.overflow = previous;
      clearTimeout(timeout);
    };
  }, [pageReady]);
  return (
    <>
      {!pageReady && (
        <div className="page-loader">
          <div className="page-loader-content">
            <span className="brand">
              Kha<span>®</span>
            </span>
            <p className="mono" role="status">
              {t("kael.loadingStudio")}
            </p>
            <div
              className="page-loader-progress"
              role="progressbar"
              aria-label={t("kael.loadingStudio")}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <span style={{ transform: `scaleX(${progress / 100})` }} />
            </div>
            <span className="mono page-loader-percent" aria-hidden="true">
              {progress}%
            </span>
            {slowLoad && (
              <button className="page-loader-skip mono" onClick={revealFallback}>
                {t("kael.skipLoading")}
              </button>
            )}
          </div>
        </div>
      )}
      <div
        className="portfolio"
        data-chapter={activeSection}
        data-quality={quality}
        data-ready={pageReady}
        inert={!pageReady}
        aria-hidden={!pageReady}
      >
        <a className="skip-nav" href="#main-content">
          {t("kael.skip")}
        </a>
        <div className="read-progress" aria-hidden="true" />
        <div className="scene-backdrop" aria-hidden="true">
          <div className="scene-halo" />
          <div className="scene-grid" />
          {showFallback && (
            <div className="scene-fallback">
              <span />
              <span />
              <span />
              <i />
            </div>
          )}
          <SceneBoundary onUnavailable={revealFallback}>
            <Suspense fallback={null}>
              <SpatialScene
                onReady={revealPage}
                onProgress={updateProgress}
                onUnavailable={revealFallback}
              />
            </Suspense>
          </SceneBoundary>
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
    </>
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
