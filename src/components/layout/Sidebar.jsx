import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Logo } from '../common/Logo'
import {
  HomeIcon,
  UserIcon,
  LibraryIcon,
  PackageIcon,
  SettingsIcon,
  LogoutIcon,
  DashboardIcon,
  ChartIcon,
  BoxIcon,
  UsersIcon,
} from '../common/Icons'
import { useAuth } from '../../hooks/useAuth'
import styles from './Sidebar.module.css'

const clientLinks = [
  { to: '/', key: 'home', icon: HomeIcon, end: true },
  { to: '/biblioteca', key: 'library', icon: LibraryIcon },
  { to: '/pedidos', key: 'orders', icon: PackageIcon },
  { to: '/perfil', key: 'account', icon: UserIcon },
  { to: '/configuracion', key: 'settings', icon: SettingsIcon },
]

const adminLinks = [
  { to: '/admin', key: 'adminDashboard', icon: DashboardIcon, end: true, module: 'dashboard' },
  { to: '/admin/catalogo', key: 'adminCatalog', icon: LibraryIcon, module: 'catalog' },
  { to: '/admin/inventario', key: 'adminInventory', icon: BoxIcon, module: 'inventory' },
  { to: '/admin/pedidos', key: 'adminOrders', icon: PackageIcon, module: 'orders' },
  { to: '/admin/usuarios', key: 'adminUsers', icon: UsersIcon, module: 'users' },
  { to: '/admin/reportes', key: 'adminReports', icon: ChartIcon, module: 'reports' },
  { to: '/perfil', key: 'account', icon: UserIcon },
  { to: '/configuracion', key: 'settings', icon: SettingsIcon },
]

export const Sidebar = () => {
  const { t } = useTranslation()
  const { logout, isStaff, can } = useAuth()
  const links = isStaff
    ? adminLinks.filter((link) => !link.module || can(link.module))
    : clientLinks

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
