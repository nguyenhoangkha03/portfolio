import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import Reveal from "../ui/Reveal";
export default function Experience() {
  const { t } = useTranslation();
  const experience = [...t("experience", { returnObjects: true })].sort(
    (a, b) => Number(b.duration.slice(0, 4)) - Number(a.duration.slice(0, 4)),
  );
  const certificates = t("certifications", { returnObjects: true });
  return (
    <section
      id="experience"
      className="experience chapter section-shell"
      data-scene-step="8"
      aria-labelledby="experience-title"
    >
      <div className="section-rule">
        <span className="eyebrow">{t("kael.journeyLabel")}</span>
        <span className="mono">03 — 04</span>
      </div>
      <div className="experience-layout">
        <Reveal className="section-heading">
          <h2 id="experience-title">
            {t("kael.journeyTitle")}
            <span className="accent">↗</span>
          </h2>
          <p>{t("kael.journeyDescription")}</p>
          <div className="experience-note mono">{t("kael.alwaysLearning")}</div>
        </Reveal>
        <div className="timeline">
          {experience.map((entry, index) => (
            <Reveal className="timeline-entry" key={entry.id}>
              <div className="timeline-date mono">
                <span className="timeline-point" />
                {entry.duration}
                <span>{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="timeline-content">
                <p className="eyebrow">{entry.location}</p>
                <h3>
                  {entry.company}
                  <ArrowUpRight size={24} />
                </h3>
                <h4>{entry.position}</h4>
                <p>{entry.description}</p>
                <ul>
                  {entry.achievements.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="tech-list">
                  {entry.technologies.slice(0, 6).map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      {Array.isArray(certificates) && (
        <Reveal className="certification-strip">
          <span className="eyebrow">{t("kael.certificates")}</span>
          <div>
            {certificates.map((item, index) => (
              <span key={index}>
                <span className="accent">✳</span>
                {item.name}
                <small className="mono">
                  {item.issuer} / {item.date}
                </small>
              </span>
            ))}
          </div>
        </Reveal>
      )}
    </section>
  );
}
