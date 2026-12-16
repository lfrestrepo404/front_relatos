import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { LandingHeader } from '../components/layout/LandingHeader'
import { Input } from '../components/common/Input'
import { Button } from '../components/common/Button'
import {
  BookOpenIcon,
  CartIcon,
  LibraryIcon,
  CheckIcon,
  LoginIcon,
  MailIcon,
  LockIcon,
  PhoneIcon,
  UserIcon,
} from '../components/common/Icons'
import base from './Login.module.css'
import styles from './Register.module.css'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Supuesto (no definido por el negocio): mínimo 8, mayúscula, minúscula y número
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/
const PHONE_REGEX = /^\+?[\d\s-]{7,18}$/

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phone: '',
  country: '',
  city: '',
}

const features = [
  { icon: CartIcon, key: 'buy', tone: 'orange' },
  { icon: BookOpenIcon, key: 'orders', tone: 'purple' },
  { icon: LibraryIcon, key: 'library', tone: 'orange' },
]

export const Register = () => {
  const { t, i18n } = useTranslation()
  useScrollReveal()
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createdEmail, setCreatedEmail] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // Se guardan claves (no textos) para que el mensaje siga el idioma activo
  const validate = () => {
    const next = {}
    if (!form.firstName.trim()) next.firstName = 'register.errors.firstNameRequired'
    if (!form.lastName.trim()) next.lastName = 'register.errors.lastNameRequired'
    if (!form.email.trim()) {
      next.email = 'register.errors.emailRequired'
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      next.email = 'register.errors.emailInvalid'
    }
    if (!form.password) {
      next.password = 'register.errors.passwordRequired'
    } else if (!PASSWORD_REGEX.test(form.password)) {
      next.password = 'register.errors.passwordWeak'
    }
    if (form.phone.trim() && !PHONE_REGEX.test(form.phone.trim())) {
      next.phone = 'register.errors.phoneInvalid'
    }
    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    setSubmitError('')
    if (Object.keys(next).length > 0) {
      setSubmitError('register.errors.form')
      return
    }

    setSubmitting(true)
    try {
      await register({ ...form, language: i18n.resolvedLanguage })
      setCreatedEmail(form.email.trim().toLowerCase())
    } catch (error) {
      setSubmitError(
        error.code === 'EMAIL_TAKEN'
          ? 'register.errors.emailTaken'
          : 'register.errors.generic',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const optional = (key) => `${t(`register.${key}.label`)} ${t('register.optional')}`

  return (
    <div className={base.page}>
      <div className={base.wave} aria-hidden="true" />

      <LandingHeader showNav={false} />

      <main className={base.layout}>
        <section className={base.hero} aria-labelledby="hero-title" data-aos="fade-up">
          <span className={base.badge}>
            <BookOpenIcon />
            {t('register.badge')}
          </span>
          <h1 id="hero-title" className={base.title}>
            {t('register.titleStart')}
            <span className={base.accent}> {t('register.titleAccent')}</span>
          </h1>
          <p className={base.lead}>{t('register.lead')}</p>
          <ul className={base.features}>
            {features.map(({ icon: Icon, key, tone }) => (
              <li key={key} className={base.feature}>
                <Icon className={base[tone]} />
                {t(`register.features.${key}`)}
              </li>
            ))}
          </ul>
        </section>

        <section
          className={base.cardWrap}
          aria-labelledby="register-title"
          data-aos="fade-up"
          data-aos-delay="100"
        >
          <div className={base.blob} aria-hidden="true" />
          <div className={base.card}>
            {createdEmail ? (
              <div className={styles.success} role="status">
                <div className={styles.successIcon} aria-hidden="true">
                  <CheckIcon />
                </div>
                <h2 id="register-title" className={base.cardTitle}>
                  {t('register.success.title')}
                </h2>
                <p className={base.cardSubtitle}>
                  {t('register.success.message', { email: createdEmail })}
                </p>
                <Button
                  icon={LoginIcon}
                  className={base.submit}
                  onClick={() => navigate('/login')}
                >
                  {t('register.success.action')}
                </Button>
              </div>
            ) : (
              <>
                <div className={base.cardIcon} aria-hidden="true">
                  <BookOpenIcon />
                </div>
                <h2 id="register-title" className={base.cardTitle}>
                  {t('register.cardTitle')}
                </h2>
                <p className={base.cardSubtitle}>{t('register.cardSubtitle')}</p>

                <form
                  className={`${base.form} ${styles.form}`}
                  onSubmit={handleSubmit}
                  noValidate
                >
                  {submitError && (
                    <p className={base.formError} role="alert">
                      {t(submitError)}
                      {submitError === 'register.errors.emailTaken' && (
                        <>
                          {' '}
                          <Link to="/login">{t('register.login')}</Link>
                        </>
                      )}
                    </p>
                  )}

                  <div className={styles.row}>
                    <Input
                      label={t('register.firstName.label')}
                      icon={UserIcon}
                      name="firstName"
                      autoComplete="given-name"
                      aria-required="true"
                      placeholder={t('register.firstName.placeholder')}
                      value={form.firstName}
                      onChange={handleChange}
                      error={errors.firstName && t(errors.firstName)}
                    />
                    <Input
                      label={t('register.lastName.label')}
                      icon={UserIcon}
                      name="lastName"
                      autoComplete="family-name"
                      aria-required="true"
                      placeholder={t('register.lastName.placeholder')}
                      value={form.lastName}
                      onChange={handleChange}
                      error={errors.lastName && t(errors.lastName)}
                    />
                  </div>
                  <Input
                    label={t('register.email.label')}
                    icon={MailIcon}
                    type="email"
                    name="email"
                    autoComplete="email"
                    aria-required="true"
                    placeholder={t('register.email.placeholder')}
                    value={form.email}
                    onChange={handleChange}
                    error={errors.email && t(errors.email)}
                  />
                  <Input
                    label={t('register.password.label')}
                    icon={LockIcon}
                    type="password"
                    name="password"
                    autoComplete="new-password"
                    aria-required="true"
                    placeholder={t('register.password.placeholder')}
                    hint={t('register.password.hint')}
                    value={form.password}
                    onChange={handleChange}
                    error={errors.password && t(errors.password)}
                  />

                  <Input
                    label={optional('phone')}
                    icon={PhoneIcon}
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    placeholder={t('register.phone.placeholder')}
                    value={form.phone}
                    onChange={handleChange}
                    error={errors.phone && t(errors.phone)}
                  />
                  <div className={styles.row}>
                    <Input
                      label={optional('country')}
                      name="country"
                      autoComplete="country-name"
                      placeholder={t('register.country.placeholder')}
                      value={form.country}
                      onChange={handleChange}
                    />
                    <Input
                      label={optional('city')}
                      name="city"
                      autoComplete="address-level2"
                      placeholder={t('register.city.placeholder')}
                      value={form.city}
                      onChange={handleChange}
                    />
                  </div>

                  <Button
                    type="submit"
                    className={base.submit}
                    disabled={submitting}
                  >
                    {submitting
                      ? t('register.submitting')
                      : t('register.submit')}
                  </Button>
                </form>

                <p className={base.register}>
                  {t('register.haveAccount')}{' '}
                  <Link to="/login">{t('register.login')}</Link>
                </p>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
