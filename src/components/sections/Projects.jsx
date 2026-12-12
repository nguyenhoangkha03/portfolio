import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Github, Plus, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import Reveal from "../ui/Reveal";
import Tilt from "../ui/Tilt";
function ProjectLinks({ project }) {
  const { t } = useTranslation();
  return (
    <div className="action-row">
      {project.links?.live && project.links.live !== "#" && (
        <a
          className="button button-primary"
          href={project.links.live}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("kael.live")}
          <span>
            <ArrowUpRight size={17} />
          </span>
        </a>
      )}
      {project.links?.github && (
        <a
          className="icon-button"
          href={project.links.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${t("kael.source")}: ${project.title}`}
        >
          <Github size={19} />
        </a>
      )}
    </div>
  );
}
function ProjectDialog({ project, onClose }) {
  const { t } = useTranslation();
  const dialog = useRef();
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    element.showModal();
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = original;
      previousFocus?.focus();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="project-dialog"
      aria-labelledby="dialog-project-title"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="dialog-content">
        <button
          className="icon-button dialog-close"
          onClick={onClose}
          aria-label={t("kael.close")}
        >
          <X size={21} />
        </button>
        <img className="dialog-image" src={project.image} alt={project.title} />
        <div className="dialog-body">
          <p className="eyebrow">
            {project.category} / {String(project.id).padStart(2, "0")}
          </p>
          <h2 id="dialog-project-title">{project.title}</h2>
          <p>{project.description}</p>
          <div className="tech-list">
            {project.technologies.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
          {project.highlights?.length > 0 && (
            <ul className="project-highlights">
              {project.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          <ProjectLinks project={project} />
        </div>
      </div>
    </dialog>
  );
}
export default function Projects() {
  const { t } = useTranslation();
  const projects = t("projects", { returnObjects: true });
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const categories = [...new Set(projects.map((project) => project.category))];
  const filtered =
    filter === "all"
      ? projects
      : projects.filter((project) => project.category === filter);
  const selected = projects.find((project) => project.id === selectedId);
  return (
    <section
      id="projects"
      className="projects-section section-shell" data-scene-step="5"
      aria-labelledby="projects-title"
    >
      <div className="section-rule" data-swarm="line">
        <span className="eyebrow">{t("kael.workLabel")}</span>
      </div>
      <Reveal className="section-heading work-heading">
        <h2 id="projects-title" data-swarm="text">
          {t("kael.workTitle")}
          <span className="accent">.</span>
        </h2>
        <p data-swarm="text">{t("kael.workDescription")}</p>
      </Reveal>
      <div className="project-archive">
        <Reveal className="archive-heading gallery-intro">
          <div>
            <p className="eyebrow">{t("kael.archiveLabel")}</p>
            <h3>{t("kael.archiveTitle")}</h3>
          </div>
          <span className="archive-count mono">
            {String(projects.length).padStart(2, "0")} / {t("kael.projects")}
          </span>
        </Reveal>
        <div
          className="archive-filters"
          data-swarm="box"
          role="group"
          aria-label={t("projects_section.filter_by")}
        >
          {["all", ...categories].map((category) => (
            <button
              key={category}
              className={filter === category ? "is-active" : ""}
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
            >
              {category === "all" ? t("kael.all") : category}
            </button>
          ))}
        </div>
        <div className="archive-list">
          {filtered.map((project) => (
            <button
              className="archive-card" data-swarm="box"
              key={project.id}
              onClick={() => setSelectedId(project.id)}
            >
              <div className="archive-image" data-swarm="image">
                <img
                  src={project.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width="480"
                  height="300"
                />
                <span className="archive-open">
                  <ArrowUpRight size={24} />
                </span>
              </div>
              <div className="archive-card-info">
                <span className="mono">
                  {project.category}{" "}
                  <i>/{String(project.id).padStart(2, "0")}</i>
                </span>
                <h3 data-swarm="text">{project.title}</h3>
                <span className="archive-tech mono">
                  {project.technologies.slice(0, 3).join(" · ")}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
      {projects.slice(0, 3).map((project, index) => (
        <article
          key={project.id}
          className={`project-exhibit chapter exhibit-${index}`}
          data-scene-step={index + 6}
          data-nav-section="projects"
          aria-labelledby={`project-title-${project.id}`}
        >
          <Reveal className="project-visual" swarm="image">
            <Tilt className="project-stage">
              <span className="project-stage-index" aria-hidden="true">
                0{index + 1}
              </span>
              <div className="stage-grid" />
              <button
                className="project-screen"
                onClick={() => setSelectedId(project.id)}
                aria-label={`${t("kael.viewDetails")}: ${project.title}`}
              >
                <div className="browser-bar" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <i>
                    {project.links?.live
                      ? new URL(project.links.live).hostname
                      : "Kha / PROJECT"}
                  </i>
                  <ArrowUpRight size={12} />
                </div>
                <img
                  src={project.image}
                  alt={project.title}
                  width="960"
                  height="600"
                  loading="lazy"
                  decoding="async"
                />
                <span className="project-screen-action">
                  <Plus size={20} />
                  {t("kael.viewDetails")}
                </span>
              </button>
              <div className="stage-meta mono">
                <span>{project.category}</span>
                <span>DESIGN → DEVELOPMENT</span>
              </div>
            </Tilt>
          </Reveal>
          <Reveal className="project-copy">
            <div className="project-kicker mono">
              <span>{project.category}</span>
            </div>
            <h3 data-swarm="text" id={`project-title-${project.id}`}>{project.title}</h3>
            <p className="project-description" data-swarm="text">{project.description}</p>
            <div className="tech-list">
              {project.technologies.slice(0, 5).map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
            </div>
            <div className="project-feature">
              <span className="accent">↳</span>
              <p>{project.highlights?.[0]}</p>
            </div>
            <ProjectLinks project={project} />
          </Reveal>
        </article>
      ))}
      {selected && (
        <ProjectDialog
          key={selected.id}
          project={selected}
          onClose={() => setSelectedId(null)}
        />
      )}
    </section>
  );
}
