import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="site-footer">
      <div className="footer-wordmark" aria-hidden="true">
        Kha<span>®</span>
        <i>✳</i>
      </div>
      <div className="footer-bottom">
        <p className="mono">© {new Date().getFullYear()} Kha</p>
        <p>
          {t("kael.footer")}{" "}
          <a
            className="asset-credit"
            href="/studio/CREDITS.txt"
            target="_blank"
            rel="noreferrer"
          >
            {t("kael.credits3d")}
          </a>
        </p>
        <a href="#home" className="mono">
          {t("kael.back")}
          <ArrowUpRight size={16} />
        </a>
      </div>
    </footer>
  );
}
