import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Logo } from "../common/Logo";
import { LanguageSwitcher } from "../common/LanguageSwitcher";
import { CloseIcon, MenuIcon } from "../common/Icons";
import styles from "./LandingHeader.module.css";

// Orden del menú = orden de las secciones en la página
const SECTIONS = [
  { id: "catalogo", key: "catalog" },
  { id: "como-funciona", key: "how" },
  { id: "beneficios", key: "benefits" },
];

// Menú fijo de la landing: transparente arriba; al hacer scroll se vuelve una
// píldora flotante de vidrio (blur) con barra de progreso y enlace activo.
// showNav=false (login y registro): solo logo, idioma y accesos
export const LandingHeader = ({ showNav = true }) => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Menú móvil: se cierra con Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 24);
      setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
      // Sección activa: la última cuyo borde superior ya pasó el 35% de la pantalla
      let current = "";
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) {
          current = id;
        }
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      // El fondo oscurecido es un ::before del header: un clic ahí llega con target = header
      onClick={(event) => event.target === event.currentTarget && close()}
      className={[
        styles.header,
        scrolled && styles.scrolled,
        open && styles.open,
        showNav ? styles.withNav : styles.withoutNav,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.bar}>
        <Logo />

        {showNav ? (
          <nav className={styles.nav} aria-label={t("landing.nav.label")}>
            {SECTIONS.map(({ id, key }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
              >
                {t(`landing.nav.${key}`)}
              </a>
            ))}
          </nav>
        ) : (
          <span aria-hidden="true" />
        )}

        <div className={styles.actions}>
          <LanguageSwitcher />
          <Link
            to="/login"
            className={styles.linkBtn}
            aria-current={pathname === "/login" ? "page" : undefined}
          >
            {t("landing.login")}
          </Link>
          <Link
            to="/registro"
            className={styles.cta}
            aria-current={pathname === "/registro" ? "page" : undefined}
          >
            {t("landing.register")}
          </Link>
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="landing-menu"
            aria-label={t(open ? "landing.nav.close" : "landing.nav.open")}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>

        <span
          className={styles.progress}
          style={{ "--progress": progress }}
          aria-hidden="true"
        />
      </div>

      {open && (
        <div id="landing-menu" className={styles.panel}>
          {showNav && (
            <nav aria-label={t("landing.nav.label")}>
              {SECTIONS.map(({ id, key }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={close}
                  aria-current={active === id ? "true" : undefined}
                >
                  {t(`landing.nav.${key}`)}
                </a>
              ))}
            </nav>
          )}
          <Link to="/login" className={styles.panelLogin} onClick={close}>
            {t("landing.login")}
          </Link>
          <Link to="/registro" className={styles.panelCta} onClick={close}>
            {t("landing.register")}
          </Link>
          <div className={styles.panelLang}>
            <LanguageSwitcher />
          </div>
        </div>
      )}
    </header>
  );
};
