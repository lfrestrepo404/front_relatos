import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Logo } from '../common/Logo'
import {
  HomeIcon,
  BookOpenIcon,
  UserIcon,
  LibraryIcon,
  SettingsIcon,
  LogoutIcon,
} from '../common/Icons'
import { useAuth } from '../../hooks/useAuth'
import styles from './Sidebar.module.css'

const links = [
  { to: '/', key: 'home', icon: HomeIcon, end: true },
  { to: '/catalogo', key: 'explore', icon: BookOpenIcon },
  { to: '/perfil', key: 'account', icon: UserIcon },
  { to: '/biblioteca', key: 'library', icon: LibraryIcon },
  { to: '/configuracion', key: 'settings', icon: SettingsIcon },
]

export const Sidebar = () => {
  const { t } = useTranslation()
  const { logout } = useAuth()

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <Logo />
      </div>

      <nav className={styles.nav} aria-label={t('nav.label')}>
        <ul className={styles.list}>
          {links.map(({ to, key, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `${styles.link} ${isActive ? styles.active : ''}`
                }
              >
                <Icon className={styles.icon} />
                <span className={styles.label}>{t(`nav.${key}`)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <button type="button" className={styles.logout} onClick={logout}>
        <LogoutIcon className={styles.icon} />
        <span className={styles.label}>{t('nav.logout')}</span>
      </button>
    </aside>
  )
}
