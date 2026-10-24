import { ArrowUpRight, Download, Layers3, Code2, Workflow } from "lucide-react";
import { useTranslation } from "react-i18next";
import Reveal from "../ui/Reveal";
import Tilt from "../ui/Tilt";
export default function About() {
  const { t } = useTranslation();
  const personal = t("personal", { returnObjects: true });
  const skills = t("skills", { returnObjects: true });
  const icons = [Layers3, Code2, Workflow];
  return (
    <section
      id="about"
      className="about chapter section-shell"
      data-scene-step="4"
      aria-labelledby="about-title"
    >
      <div className="section-rule">
        <span className="eyebrow">{t("kael.introLabel")}</span>
        <span className="mono">01 — 04</span>
      </div>
      <Reveal className="section-heading">
        <h2 id="about-title">
          {t("kael.introTitle")}
          <span className="accent">*</span>
        </h2>
        <p>{t("kael.introDescription")}</p>
      </Reveal>
      <div className="about-layout">
        <Reveal className="profile-wrap">
          <Tilt className="profile-card">
            <img
              src="/avatar.webp"
              alt={personal.name}
              width="640"
              height="800"
              loading="lazy"
            />
            <div className="profile-overlay">
              <span className="mono">{t("kael.behind")}</span>
              <h3>Nguyễn Hoàng Kha</h3>
              <p>{personal.title}</p>
              <a
                className="icon-button"
                href={personal.resume}
                download
                aria-label={t("kael.resume")}
              >
                <Download size={19} />
              </a>
            </div>
            <div className="profile-stamp mono">
              Kha®
              <br />
              CAN THO, VN
            </div>
          </Tilt>
        </Reveal>
        <div className="about-content">
          <Reveal>
            <p className="lead">{t("kael.aboutLead")}</p>
            <a className="text-link" href="#contact">
              {t("kael.together")}
              <ArrowUpRight size={17} />
            </a>
          </Reveal>
          <div className="discipline-list">
            {["frontend", "backend", "tools"].map((group, index) => {
              const Icon = icons[index];
              return (
                <Reveal key={group} className="discipline" delay={index * 0.05}>
                  <div className="discipline-icon">
                    <Icon size={23} strokeWidth={1.3} />
                  </div>
                  <div>
                    <h3>{t(`kael.${group}`)}</h3>
                    <p>{t(`kael.${group}Description`)}</p>
                    <div className="tech-list">
                      {(skills[group] || []).slice(0, 5).map((skill) => (
                        <span key={skill.name}>{skill.name}</span>
                      ))}
                    </div>
                  </div>
                  <span className="mono discipline-number">0{index + 1}</span>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
      <div className="stack-strip" aria-label={t("kael.stack")}>
        <span className="eyebrow">{t("kael.stack")}</span>
        <div>
          {[
            "React",
            "Next.js",
            "Node.js",
            "TypeScript",
            "PostgreSQL",
            "Docker",
            "Flutter",
          ].map((tech) => (
            <span key={tech}>
              {tech}
              <i>✳</i>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
