import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import Reveal from "../ui/Reveal";

export default function StudioTour() {
  const { t } = useTranslation();
  return (
    <section
      id="studio"
      className="studio-tour"
      aria-label={t("kael.studioTitle")}
    >
      {["desk", "gallery", "library"].map((stop, index) => (
        <article
          key={stop}
          className={`tour-stop tour-${stop}`}
          data-scene-step={index + 1}
          data-nav-section="studio"
          aria-labelledby={`tour-${stop}-title`}
        >
          <Reveal className="tour-card">
            <div className="tour-counter mono">
              <span>STUDIO 01</span>
              <span>0{index + 1} / 03</span>
            </div>
            <p className="eyebrow">{t(`kael.${stop}Label`)}</p>
            <h2 id={`tour-${stop}-title`}>{t(`kael.${stop}Title`)}</h2>
            <p>{t(`kael.${stop}Text`)}</p>
            <div className="tour-tags mono">{t(`kael.${stop}Tags`)}</div>
            <a
              className="text-link"
              href={
                stop === "gallery"
                  ? "#projects"
                  : stop === "library"
                    ? "#experience"
                    : "#about"
              }
            >
              {t(`kael.${stop}Link`)}
              <ArrowUpRight size={16} />
            </a>
            <div className="tour-next mono">
              <ArrowDown size={14} />
              <span>
                {t(index === 2 ? "kael.tourEnd" : "kael.tourContinue")}
              </span>
            </div>
          </Reveal>
          <div className="room-location mono" aria-hidden="true">
            <span className="room-location-dot" />
            <span>{t(`kael.${stop}Label`)}</span>
            <span>Kha / STUDIO</span>
          </div>
        </article>
      ))}
    </section>
  );
}
