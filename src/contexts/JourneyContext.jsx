import { createContext, useContext, useEffect, useRef, useState } from "react";

const JourneyContext = createContext(null);
export function JourneyProvider({ children }) {
  const scene = useRef({ step: 0, progress: 0, pointer: { x: 0, y: 0 } });
  const [activeSection, setActiveSection] = useState("home");
  const [systemReduced, setSystemReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [motionSetting, setMotionSetting] = useState(() => {
    try {
      return localStorage.getItem("kael-motion") || "system";
    } catch {
      return "system";
    }
  });
  const [quality, setQuality] = useState(() => {
    try {
      return localStorage.getItem("kael-quality") === "eco" ? "eco" : "auto";
    } catch {
      return "auto";
    }
  });
  const reducedMotion =
    motionSetting === "reduced" ||
    (motionSetting === "system" && systemReduced);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSystemReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion
      ? "reduced"
      : "full";
    return () => {
      delete document.documentElement.dataset.motion;
    };
  }, [reducedMotion]);
  useEffect(() => {
    let anchors = [];
    let frame = 0;
    let measureFrame = 0;
    const measure = () => {
      anchors = [...document.querySelectorAll("[data-scene-step]")].map(
        (el) => ({
          top: Math.max(
            0,
            el.getBoundingClientRect().top +
              window.scrollY -
              window.innerHeight * 0.22,
          ),
          step: Number(el.dataset.sceneStep),
          section: el.dataset.navSection || el.id,
        }),
      );
      update();
    };
    const update = () => {
      frame = 0;
      const scroll = window.scrollY;
      let index = 0;
      while (index < anchors.length - 1 && scroll >= anchors[index + 1].top)
        index++;
      const current = anchors[index];
      const next = anchors[index + 1];
      if (!current) return;
      const fraction = next
        ? Math.max(
            0,
            Math.min(
              1,
              (scroll - current.top) / Math.max(1, next.top - current.top),
            ),
          )
        : 0;
      scene.current.step =
        current.step +
        (next
          ? (next.step - current.step) * Math.max(0, (fraction - 0.5) / 0.5)
          : 0);
      scene.current.progress = Math.min(
        1,
        scroll /
          Math.max(1, document.documentElement.scrollHeight - innerHeight),
      );
      document.documentElement.style.setProperty(
        "--read-progress",
        scene.current.progress,
      );
      setActiveSection((previous) =>
        previous === current.section ? previous : current.section,
      );
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      cancelAnimationFrame(measureFrame);
      measureFrame = requestAnimationFrame(measure);
    };
    const onPointer = (event) => {
      scene.current.pointer.x = (event.clientX / innerWidth) * 2 - 1;
      scene.current.pointer.y = (event.clientY / innerHeight) * 2 - 1;
    };
    measure();
    const observer = new ResizeObserver(onResize);
    observer.observe(document.getElementById("main-content"));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.fonts?.addEventListener("loadingdone", onResize);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(measureFrame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.fonts?.removeEventListener("loadingdone", onResize);
    };
  }, []);
  const toggleMotion = () => {
    const next = reducedMotion ? "full" : "reduced";
    setMotionSetting(next);
    try {
      localStorage.setItem("kael-motion", next);
    } catch {
      /* Session setting remains available. */
    }
  };
  const toggleQuality = () => {
    const next = quality === "auto" ? "eco" : "auto";
    setQuality(next);
    try {
      localStorage.setItem("kael-quality", next);
    } catch {
      /* Session setting remains available. */
    }
  };
  return (
    <JourneyContext.Provider
      value={{
        scene,
        activeSection,
        reducedMotion,
        toggleMotion,
        quality,
        toggleQuality,
      }}
    >
      {children}
    </JourneyContext.Provider>
  );
}
export function useJourney() {
  const value = useContext(JourneyContext);
  if (!value) throw new Error("useJourney must be used within JourneyProvider");
  return value;
}
