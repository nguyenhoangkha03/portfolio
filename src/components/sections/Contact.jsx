import { useRef, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import emailjs from "@emailjs/browser";
import { ArrowUpRight, Check, Copy, Github, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import Reveal from "../ui/Reveal";
export default function Contact() {
  const { t } = useTranslation();
  const personal = t("personal", { returnObjects: true });
  const social = t("social", { returnObjects: true });
  const [status, setStatus] = useState(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatus("copyError");
    }
  };
  const submit = async (data) => {
    setStatus(null);
    try {
      const service = import.meta.env.VITE_EMAILJS_SERVICE_ID;
      const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
      const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
      if (!service || !template || !publicKey)
        throw new Error("Email service is not configured");
      await emailjs.send(service, template, data, publicKey);
      setStatus("success");
      reset();
    } catch {
      setStatus("error");
    }
  };
  const fields = [
    { name: "first_name", label: "firstname", autoComplete: "given-name" },
    { name: "last_name", label: "lastname", autoComplete: "family-name" },
    {
      name: "user_email",
      label: "email",
      type: "email",
      autoComplete: "email",
    },
    { name: "subject", label: "subject", autoComplete: "off" },
  ];
  return (
    <section
      id="contact"
      className="contact chapter section-shell"
      data-scene-step="9"
      aria-labelledby="contact-title"
    >
      <div className="section-rule" data-swarm="line">
        <span className="eyebrow">{t("kael.contactLabel")}</span>
      </div>
      <Reveal className="contact-heading">
        <span className="contact-star" aria-hidden="true">
          ✳
        </span>
        <h2 data-swarm="text" id="contact-title">
          {t("kael.contactLine1")}
          <br />
          <em>{t("kael.contactLine2")}</em>
        </h2>
        <p data-swarm="text">{t("kael.contactDescription")}</p>
      </Reveal>
      <div className="contact-layout">
        <Reveal className="contact-direct" swarm="box">
          <p className="eyebrow">{t("kael.sayHello")}</p>
          <div className="email-row">
            <a className="contact-email" href={`mailto:${personal.email}`}>
              {personal.email}
              <ArrowUpRight size={24} />
            </a>
            <button
              className="icon-button copy-button"
              onClick={copyEmail}
              aria-label={t(copied ? "kael.copied" : "kael.copyEmail")}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>
            <span className="sr-only" role="status">
              {copied ? t("kael.copied") : ""}
            </span>
          </div>
          <p className="mono">
            {personal.location}
            <br />
            <a href={`tel:${personal.phone.replace(/\s/g, "")}`}>
              {personal.phone}
            </a>
          </p>
          <div className="contact-socials">
            <a href={social.github} target="_blank" rel="noopener noreferrer">
              <Github size={16} />
              GitHub
              <ArrowUpRight size={15} />
            </a>
            <a href={social.zalo} target="_blank" rel="noopener noreferrer">
              Zalo
              <ArrowUpRight size={15} />
            </a>
            <a href={social.facebook} target="_blank" rel="noopener noreferrer">
              Facebook
              <ArrowUpRight size={15} />
            </a>
          </div>
          <a className="text-link" href={personal.resume} download>
            {t("kael.resume")}
            <ArrowUpRight size={17} />
          </a>
        </Reveal>
        <Reveal className="contact-form" swarm="box">
          <div className="form-title">
            <h3>{t("kael.formTitle")}</h3>
            <span className="accent">↗</span>
          </div>
          <form onSubmit={handleSubmit(submit)} noValidate>
            <div className="form-grid">
              {fields.map((field) => (
                <div className="form-field" key={field.name}>
                  <label htmlFor={`contact-${field.name}`}>
                    {t(`contact_section.form_${field.label}`)}{" "}
                    <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`contact-${field.name}`}
                    type={field.type || "text"}
                    autoComplete={field.autoComplete}
                    aria-required="true"
                    aria-invalid={Boolean(errors[field.name])}
                    aria-describedby={
                      errors[field.name] ? `${field.name}-error` : undefined
                    }
                    {...register(field.name, {
                      setValueAs: (value) => value.trim(),
                      required: t(`contact_section.form_${field.label}_error`),
                      ...(field.type === "email"
                        ? {
                            pattern: {
                              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                              message: t("contact_section.form_email_invalid"),
                            },
                          }
                        : {}),
                    })}
                  />
                  {errors[field.name] && (
                    <p id={`${field.name}-error`} className="field-error">
                      {errors[field.name].message}
                    </p>
                  )}
                </div>
              ))}
            </div>
            <div className="form-field">
              <label htmlFor="contact-message">
                {t("contact_section.form_message")}{" "}
                <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="contact-message"
                rows={4}
                aria-required="true"
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "message-error" : undefined}
                {...register("message", {
                  setValueAs: (value) => value.trim(),
                  required: t("contact_section.form_message_error"),
                  minLength: {
                    value: 10,
                    message: t("contact_section.form_message_minlength"),
                  },
                })}
                placeholder={t("contact_section.form_message_placeholder")}
              />
              {errors.message && (
                <p id="message-error" className="field-error">
                  {errors.message.message}
                </p>
              )}
            </div>
            <div className="form-bottom">
              <span className="mono">{t("kael.formNote")}</span>
              <button
                type="submit"
                className="button button-primary"
                disabled={isSubmitting}
              >
                {t(isSubmitting ? "kael.sending" : "kael.send")}
                <span>
                  <Send size={16} />
                </span>
              </button>
            </div>
            <div aria-live="polite" aria-atomic="true">
              {status && (
                <p className={`form-status ${status}`}>
                  {t(
                    status === "copyError"
                      ? "kael.copyError"
                      : `contact_section.form_${status}`,
                  )}
                  {status === "error" && (
                    <>
                      {" "}
                      <a href={`mailto:${personal.email}`}>
                        {t("kael.emailAlternative")}
                      </a>
                    </>
                  )}
                </p>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
