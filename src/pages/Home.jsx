import { Button } from '../components/common/Button'
import { useAuth } from '../hooks/useAuth'
import styles from './Home.module.css'

// Pantalla temporal: será reemplazada por el dashboard
export const Home = () => {
  const { user, logout } = useAuth()

  return (
    <main className={styles.page}>
      <h1>Hola, {user.firstName}</h1>
      <p>Sesión iniciada como {user.email} ({user.role}).</p>
      <Button variant="secondary" onClick={logout}>
        Cerrar sesión
      </Button>
    </main>
  )
}
