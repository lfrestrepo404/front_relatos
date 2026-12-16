import { Link, useLocation } from "react-router-dom";
import styles from "./Logo.module.css";

// El logo siempre es un enlace a "/": sin sesión es la landing; dentro del panel,
// el inicio del perfil (cliente: catálogo, personal: su panel).
export const Logo = ({ className = "" }) => {
  const { pathname } = useLocation();
  // Si ya está en "/", el clic sube al inicio de la página en vez de no hacer nada
  const handleClick = () => {
    if (pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Link
      to="/"
      aria-label="Relatos de Papel"
      onClick={handleClick}
      className={`${styles.logo} ${className}`}
    >
      <svg
        className={styles.mark}
        viewBox="0 0 64 56"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M32 12C26 6.5 16.5 5 5 6v38c11.5-1 21 .5 27 6 6-5.500 15.5-7 27-6V6C47.5 5 38 6.5 32 12Z" />
        <path d="M32 12v38" />
        <path
          d="M12 15c5-.3 9 .6 13 3M12 25c5-.3 9 .6 13 3M52 15c-5-.3-9 .6-13 3M52 25c-5-.3-9 .6-13 3"
          strokeWidth="2.5"
        />
      </svg>
      <span className={styles.name}>
        <span className={styles.line}>Relatos de</span>
        <span className={styles.line}>
          Papel
          <svg
            className={styles.feather}
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M20.5 2.5C12 3 6.5 8 5 15.5L3 21l1.2.5 2.6-3c.6.1 1.3.1 2 0C16 18 20 11 20.5 2.5ZM8 16c2-3.5 5-6 8.5-7.5C14.5 11.5 12 14 8 16Z" />
          </svg>
        </span>
      </span>
    </Link>
  );
};
