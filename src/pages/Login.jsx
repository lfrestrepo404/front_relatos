import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { LandingHeader } from '../components/layout/LandingHeader'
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
  { icon: BookOpenIcon, key: 'explore', tone: 'purple' },
  { icon: HeartIcon, key: 'library', tone: 'orange' },
  { icon: UsersIcon, key: 'authors', tone: 'purple' },
]

export const Login = () => {
  const { t } = useTranslation()
  useScrollReveal()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // Si venía de una ruta privada, vuelve a ella; si no, entra al inicio
  const redirectTo = location.state?.from?.pathname ?? '/'

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // Se guardan claves (no textos) para que el mensaje siga el idioma activo
  const validate = () => {
    const next = {}
    if (!form.email.trim()) {
      next.email = 'login.errors.emailRequired'
    } else if (!EMAIL_REGEX.test(form.email)) {
      next.email = 'login.errors.emailInvalid'
    }
    if (!form.password) {
      next.password = 'login.errors.passwordRequired'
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
      const session = await login(form)
      const isStaff = session.role !== 'cliente'
      navigate(isStaff ? '/admin' : redirectTo, { replace: true })
    } catch (error) {
      setSubmitError(
        error.code === 'INVALID_CREDENTIALS'
          ? 'login.errors.invalidCredentials'
          : error.code === 'ACCOUNT_DISABLED'
            ? 'login.errors.disabled'
            : 'login.errors.generic',
      )
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.wave} aria-hidden="true" />

      <LandingHeader showNav={false} />

      <main className={styles.layout}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <span className={styles.badge}>
            <BookOpenIcon />
            {t('login.badge')}
          </span>
          <h1 id="hero-title" className={styles.title} data-aos="fade-up">
            {t('login.titleStart')}
            <span className={styles.accent}> {t('login.titleAccent')}</span>
          </h1>
          <p className={styles.lead}>{t('login.lead')}</p>
          <ul className={styles.features}>
            {features.map(({ icon: Icon, key, tone }) => (
              <li key={key} className={styles.feature}>
                <Icon className={styles[tone]} />
                {t(`login.features.${key}`)}
              </li>
            ))}
          </ul>
          <img
            className={styles.illustration}
            src={booksIllustration}
            alt=""
          />
        </section>

        <section
          className={styles.cardWrap}
          aria-labelledby="login-title"
          data-aos="fade-up"
          data-aos-delay="100"
        >
          <div className={styles.blob} aria-hidden="true" />
          <div className={styles.card}>
            <div className={styles.cardIcon} aria-hidden="true">
              <BookOpenIcon />
            </div>
            <h2 id="login-title" className={styles.cardTitle}>
              {t('login.cardTitle')}
            </h2>
            <p className={styles.cardSubtitle}>{t('login.cardSubtitle')}</p>

            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              {submitError && (
                <p className={styles.formError} role="alert">
                  {t(submitError)}
                </p>
              )}
              <Input
                label={t('login.email.label')}
                icon={MailIcon}
                type="email"
                name="email"
                autoComplete="email"
                placeholder={t('login.email.placeholder')}
                value={form.email}
                onChange={handleChange}
                error={errors.email && t(errors.email)}
              />
              <Input
                label={t('login.password.label')}
                icon={LockIcon}
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder={t('login.password.placeholder')}
                value={form.password}
                onChange={handleChange}
                error={errors.password && t(errors.password)}
              />
              <Link className={styles.forgot} to="/recuperar-contrasena">
                {t('login.forgot')}
              </Link>
              <Button
                type="submit"
                className={styles.submit}
                icon={LoginIcon}
                disabled={submitting}
              >
                {submitting ? t('login.submitting') : t('login.submit')}
              </Button>
            </form>

            <p className={styles.register}>
              {t('login.noAccount')}{' '}
              <Link to="/registro">{t('login.register')}</Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
