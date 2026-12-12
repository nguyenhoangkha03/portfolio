import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Menu,
  Moon,
  Pause,
  Play,
  Sun,
  X,
  Zap,
  Leaf,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../contexts/ThemeContext";
import { useJourney } from "../../contexts/JourneyContext";
const SECTIONS = [
  "home",
  "projects",
  "about",
  "experience",
  "contact",
  "studio",
];
export default function Navigation() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { activeSection, reducedMotion, toggleMotion, quality, toggleQuality } =
    useJourney();
  const [open, setOpen] = useState(false);
  const trigger = useRef();
  const panel = useRef();
  const language = i18n.resolvedLanguage?.split("-")[0] || "en";
  useEffect(() => {
    if (!open) return;
    const triggerElement = trigger.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const main = document.getElementById("main-content");
    const header = document.querySelector(".site-header");
    const footer = document.querySelector(".site-footer");
    const dock = document.querySelector(".experience-controls");
    const rail = document.querySelector(".chapter-rail");
    const swarm = document.querySelector(".swarm-hud, .swarm-replay");
    const background = [main, header, footer, dock, rail, swarm].filter(Boolean);
    background.forEach((el) => {
      el.inert = true;
    });
    const elements = () => [...panel.current.querySelectorAll("a, button")];
    elements()[0]?.focus();
    const keydown = (event) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "Tab") {
        const nodes = elements();
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", keydown);
    return () => {
      background.forEach((el) => {
        el.inert = false;
      });
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", keydown);
      triggerElement?.focus({ preventScroll: true });
    };
  }, [open]);
  useEffect(() => {
    const media = matchMedia("(min-width: 901px)");
    const update = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return (
    <>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Kha — Home">
          Kha<span>®</span>
        </a>
        <nav className="desktop-nav" aria-label={t("kael.navigation")}>
          {["projects", "about", "experience", "studio"].map((section) => (
            <a
              key={section}
              href={`#${section}`}
              className={activeSection === section ? "is-active" : ""}
              aria-current={activeSection === section ? "location" : undefined}
            >
              {t(`nav.${section}`)}
            </a>
          ))}
        </nav>
        <div className="header-tools">
          <button
            className="language-button mono"
            onClick={() => i18n.changeLanguage(language === "vi" ? "en" : "vi")}
            aria-label={
              language === "vi" ? "Switch to English" : "Chuyển sang tiếng Việt"
            }
          >
            {language.toUpperCase()}
            <span>⌄</span>
          </button>
          <button
            className="icon-button theme-button"
            onClick={toggleTheme}
            aria-label={t(theme === "dark" ? "kael.light" : "kael.dark")}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <a className="header-contact" href="#contact">
            {t("kael.letsTalk")}
            <ArrowUpRight size={16} />
          </a>
          <button
            ref={trigger}
            className="icon-button mobile-menu-trigger"
            aria-label={t("kael.menu")}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(true)}
          >
            <Menu size={23} />
          </button>
        </div>
      </header>
      {open && (
        <div
          ref={panel}
          id="mobile-navigation"
          className="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label={t("kael.navigation")}
        >
          <div className="mobile-navigation-top">
            <span className="brand">
              Kha<span>®</span>
            </span>
            <button
              className="icon-button"
              onClick={() => setOpen(false)}
              aria-label={t("kael.closeMenu")}
            >
              <X size={24} />
            </button>
          </div>
          <nav>
            {SECTIONS.map((section, index) => (
              <a
                key={section}
                href={`#${section}`}
                onClick={() => setOpen(false)}
                aria-current={
                  activeSection === section ? "location" : undefined
                }
              >
                <span className="mono">0{index}</span>
                {t(`nav.${section}`)}
                <ArrowUpRight />
              </a>
            ))}
          </nav>
          <p className="mono">{t("kael.based")}</p>
        </div>
      )}
      <nav className="chapter-rail" aria-label={t("kael.chapter")}>
        {SECTIONS.map((section, index) => (
          <a
            key={section}
            href={`#${section}`}
            aria-label={t(`nav.${section}`)}
            aria-current={activeSection === section ? "location" : undefined}
            className={activeSection === section ? "is-active" : ""}
          >
            <span className="rail-number mono">0{index}</span>
            <span className="rail-dot" />
          </a>
        ))}
      </nav>
      <div className="experience-controls">
        <button
          onClick={toggleQuality}
          aria-pressed={quality === "eco"}
          aria-label={t(
            quality === "eco" ? "kael.autoEnable" : "kael.ecoEnable",
          )}
          title={t(quality === "eco" ? "kael.autoEnable" : "kael.ecoEnable")}
        >
          {quality === "eco" ? <Leaf size={13} /> : <Zap size={13} />}
          <span>{t(quality === "eco" ? "kael.eco" : "kael.auto")}</span>
        </button>
        <span className="control-divider" />
        <button
          onClick={toggleMotion}
          aria-label={t(reducedMotion ? "kael.motionOn" : "kael.motionOff")}
          aria-pressed={reducedMotion}
          title={t(reducedMotion ? "kael.motionOn" : "kael.motionOff")}
        >
          {reducedMotion ? <Play size={13} /> : <Pause size={13} />}
        </button>
      </div>
    </>
  );
}
