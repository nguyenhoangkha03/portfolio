import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Hero({ onTour }) {
  const { t, i18n } = useTranslation();
  const vi = i18n.resolvedLanguage === "vi";

  return (
    <section id="home" className="editorial-hero" data-scene-step="0" aria-labelledby="hero-title">
      <div className="editorial-hero-inner">
        <div className="editorial-top mono">
          <span data-swarm="text">{t("kael.role")}</span>
          <span data-swarm="text">{t("kael.based")}</span>
        </div>
        <div className="editorial-stage">
          <div aria-hidden="true" className="editorial-display" data-swarm="text">ENGINEER<span>.</span></div>
          <figure className="editorial-portrait" data-swarm="image">
            <svg width="0" height="0" aria-hidden="true" className="portrait-clip">
              <defs>
                <clipPath id="kha-portrait" clipPathUnits="objectBoundingBox">
                  <path d="M0,1 L0,.846 C.112,.82 .248,.799 .303,.739 Q.338,.711 .354,.721 Q.371,.662 .374,.615 C.375,.578 .303,.582 .262,.516 C.245,.489 .246,.452 .242,.432 Q.235,.4 .244,.365 L.255,.329 Q.223,.309 .248,.266 Q.269,.237 .263,.213 Q.213,.193 .244,.145 Q.227,.115 .257,.087 Q.264,.04 .353,0 L.623,0 Q.747,.043 .771,.144 Q.813,.228 .786,.388 Q.77,.441 .719,.49 C.68,.54 .686,.628 .736,.685 L.765,.709 Q.804,.676 .829,.704 Q.876,.752 .955,.754 L1,.763 L1,1 Z"/>
                </clipPath>
              </defs>
            </svg>
            <img src="/avatar.webp" width="800" height="800" fetchPriority="high" alt={vi ? "Chân dung Nguyễn Hoàng Kha" : "Portrait of Nguyen Hoang Kha"} />
          </figure>
          <div className="editorial-intro">
            <h1 id="hero-title" data-swarm="text">Nguyễn<br />Hoàng Kha</h1>
            <p data-swarm="text">{t("kael.heroDescription")}</p>
            <div className="editorial-actions" data-swarm="box">
              <a className="button button-primary" href="#projects">
                {vi ? "Xem dự án" : "Explore my work"} <ArrowUpRight size={17} />
              </a>
              {onTour && <button className="editorial-tour-button" type="button" onClick={onTour}>
                {vi ? "Xem Swarm dựng trang" : "Watch the page build"}
              </button>}
            </div>
          </div>
          <aside className="editorial-capabilities" aria-label={vi ? "Chuyên môn" : "Expertise"}>
            <p className="mono" data-swarm="text">{vi ? "Chuyên môn" : "Expertise"}</p>
            <ul>
              <li data-swarm="text">Full stack</li>
              <li data-swarm="text">{vi ? "Hệ thống AI" : "AI platforms"}</li>
              <li data-swarm="text">{vi ? "Ứng dụng web" : "Web applications"}</li>
            </ul>
          </aside>
        </div>
        <div className="editorial-bottom">
          <a href="#projects" className="mono" data-swarm="line"><ArrowDown size={16} /> {t("nav.projects")}</a>
          <a href="#studio" className="mono" data-swarm="line">{t("kael.studioTitle")} <ArrowUpRight size={16} /></a>
        </div>
      </div>
    </section>
  );
}
