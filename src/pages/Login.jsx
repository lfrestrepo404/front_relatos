import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Logo } from '../components/common/Logo'
import { Input } from '../components/common/Input'
import { Button } from '../components/common/Button'
import {
  BookOpenIcon,
  HeartIcon,
  UsersIcon,
  MailIcon,
  LockIcon,
  LoginIcon,
} from '../components/common/Icons'
import booksIllustration from '../assets/images/books-illustration.svg'
import styles from './Login.module.css'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const features = [
  { icon: BookOpenIcon, label: 'Explora libros', tone: 'purple' },
  { icon: HeartIcon, label: 'Crea tu biblioteca', tone: 'orange' },
  { icon: UsersIcon, label: 'Sigue autores', tone: 'purple' },
]

export const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // Si venía de una ruta privada, vuelve a ella después de iniciar sesión
  const redirectTo = location.state?.from?.pathname ?? '/'

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    const next = {}
    if (!form.email.trim()) {
      next.email = 'Ingresa tu correo electrónico.'
    } else if (!EMAIL_REGEX.test(form.email)) {
      next.email = 'El correo no tiene un formato válido.'
    }
    if (!form.password) {
      next.password = 'Ingresa tu contraseña.'
    }
    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    setSubmitError('')
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      await login(form)
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setSubmitError(error.message)
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.wave} aria-hidden="true" />

      <header className={styles.header}>
        <Logo />
      </header>

      <main className={styles.layout}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <span className={styles.badge}>
            <BookOpenIcon />
            Tu biblioteca digital
          </span>
          <h1 id="hero-title" className={styles.title}>
            Descubre, lee y vive
            <span className={styles.accent}> grandes historias.</span>
          </h1>
          <p className={styles.lead}>
            Explora miles de libros, sigue a tus autores favoritos, construye
            tu biblioteca personal y encuentra tu próximo gran relato.
          </p>
          <ul className={styles.features}>
            {features.map(({ icon: Icon, label, tone }) => (
              <li key={label} className={styles.feature}>
                <Icon className={styles[tone]} />
                {label}
              </li>
            ))}
          </ul>
          <img
            className={styles.illustration}
            src={booksIllustration}
            alt=""
          />
        </section>

        <section className={styles.cardWrap} aria-labelledby="login-title">
          <div className={styles.blob} aria-hidden="true" />
          <div className={styles.card}>
            <div className={styles.cardIcon} aria-hidden="true">
              <BookOpenIcon />
            </div>
            <h2 id="login-title" className={styles.cardTitle}>
              Inicia sesión
            </h2>
            <p className={styles.cardSubtitle}>
              Accede a tu cuenta en Relatos de Papel
            </p>

            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              {submitError && (
                <p className={styles.formError} role="alert">
                  {submitError}
                </p>
              )}
              <Input
                label="Correo electrónico"
                icon={MailIcon}
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Tu correo electrónico"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
              />
              <Input
                label="Contraseña"
                icon={LockIcon}
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="Tu contraseña"
                value={form.password}
                onChange={handleChange}
                error={errors.password}
              />
              <Link className={styles.forgot} to="/recuperar-contrasena">
                ¿Olvidaste tu contraseña?
              </Link>
              <Button type="submit" icon={LoginIcon} disabled={submitting}>
                {submitting ? 'Ingresando...' : 'Iniciar sesión'}
              </Button>
            </form>

            <p className={styles.register}>
              ¿No tienes una cuenta?{' '}
              <Link to="/registro">Regístrate gratis</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
