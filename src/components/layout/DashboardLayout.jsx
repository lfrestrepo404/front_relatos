import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../hooks/useAuth'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { CartPanel } from './CartPanel'
import styles from './DashboardLayout.module.css'

export const DashboardLayout = () => {
  const { t } = useTranslation()
  const [cartOpen, setCartOpen] = useState(false)
  const isAdmin = useAuth().role === 'admin'

  // Escape cierra el carrito
  useEffect(() => {
    if (!cartOpen) return
    const onKeyDown = (event) => event.key === 'Escape' && setCartOpen(false)
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [cartOpen])

  return (
    <div className={styles.app}>
      <a className={styles.skip} href="#contenido">
        {t('common.skipToContent')}
      </a>
      <Sidebar />
      <div className={styles.main}>
        <Header
          cartOpen={cartOpen}
          onToggleCart={() => setCartOpen((open) => !open)}
        />
        <main id="contenido" className={styles.content}>
          <Outlet />
        </main>
      </div>
      {!isAdmin && <CartPanel open={cartOpen} onClose={() => setCartOpen(false)} />}
      {cartOpen && (
        <div
          className={styles.overlay}
          onClick={() => setCartOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  )
}
