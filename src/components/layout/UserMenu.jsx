import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronDownIcon, LogoutIcon, UserIcon } from '../common/Icons'
import { useAuth } from '../../hooks/useAuth'
import styles from './UserMenu.module.css'

// Menú del usuario en el header: panel con sus datos, "Mi perfil" y "Cerrar sesión"
export const UserMenu = () => {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const panelId = useId()

  const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
  const fullName = `${user.firstName} ${user.lastName}`

  // Escape o clic fuera cierran el panel
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event) => event.key === 'Escape' && setOpen(false)
    const onPointerDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={t('userMenu.open', { name: user.firstName })}
      >
        <span className={styles.avatar} aria-hidden="true">
          {initials}
        </span>
        <span className={styles.name}>{user.firstName}</span>
        <ChevronDownIcon className={`${styles.chevron} ${open ? styles.flip : ''}`} />
      </button>

      {open && (
        <div id={panelId} className={styles.panel} role="menu" aria-label={t('userMenu.title')}>
          <div className={styles.profile}>
            <span className={`${styles.avatar} ${styles.big}`} aria-hidden="true">
              {initials}
            </span>
            <div className={styles.who}>
              <strong>{fullName}</strong>
              <span>{user.email}</span>
            </div>
          </div>

          <Link
            to="/perfil"
            className={styles.item}
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            <UserIcon />
            {t('userMenu.profile')}
          </Link>
          <button
            type="button"
            className={`${styles.item} ${styles.logout}`}
            role="menuitem"
            onClick={logout}
          >
            <LogoutIcon />
            {t('nav.logout')}
          </button>
        </div>
      )}
    </div>
  )
}
