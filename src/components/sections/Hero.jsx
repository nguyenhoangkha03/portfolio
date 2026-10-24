import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import Reveal from "../ui/Reveal";
export default function Hero() {
  const { t } = useTranslation();
  return (
    <section
      id="home"
      className="hero chapter"
      data-scene-step="0"
      aria-labelledby="hero-title"
    >
      <div className="hero-topline mono">
        <span>
          <i className="status-dot" />
          {t("kael.role")}
        </span>
        <span>PORTFOLIO / 2026</span>
      </div>
      <div className="hero-main">
        <Reveal className="hero-copy">
          <p className="eyebrow hero-pretitle">{t("kael.heroPretitle")}</p>
          <h1 id="hero-title">
            <span>{t("kael.heroWord1")}</span>
            <span className="outlined-word">
              {t("kael.heroWord2")}
              <i>↗</i>
            </span>
          </h1>
          <p className="hero-description">{t("kael.heroDescription")}</p>
          <div className="action-row">
            <a className="button button-primary" href="#studio">
              {t("kael.enterStudio")}
              <span>
                <ArrowUpRight size={19} />
              </span>
            </a>
            <a className="hero-about-link" href="#about">
              {t("kael.meet")}
              <ArrowUpRight size={15} />
            </a>
          </div>
        </Reveal>
        <div className="sculpture-caption mono" aria-hidden="true">
          <span className="crosshair">+</span>
          <div>
            <strong>ROOM 001 — THE STUDIO</strong>
            <span>A SPACE FOR IDEAS</span>
          </div>
          <span className="caption-orbit">◎</span>
        </div>
      </div>
      <div className="hero-bottom">
        <a className="scroll-cue mono" href="#studio">
          <span>
            <ArrowDown size={17} />
          </span>
          {t("kael.scroll")}
        </a>
        <span className="hero-signature">
          Kha<span>®</span>
        </span>
        <span className="mono hero-location">
          10°02′ N / 105°47′ E<br />
          {t("kael.based")}
        </span>
      </div>
    </section>
  );
}
