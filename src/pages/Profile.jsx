import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import { Input } from '../components/common/Input'
import { Button } from '../components/common/Button'
import { MailIcon, PhoneIcon, UserIcon } from '../components/common/Icons'
import styles from './Profile.module.css'

const PHONE_REGEX = /^\+?[\d\s-]{7,18}$/

// Mi perfil: datos personales del registro (RF-01). El correo no se edita.
export const Profile = () => {
  const { t } = useTranslation()
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone ?? '',
    country: user.country ?? '',
    city: user.city ?? '',
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | saving | saved | error

  const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (status === 'saved') setStatus('idle')
  }

  const validate = () => {
    const next = {}
    if (!form.firstName.trim()) next.firstName = 'register.errors.firstNameRequired'
    if (!form.lastName.trim()) next.lastName = 'register.errors.lastNameRequired'
    if (form.phone.trim() && !PHONE_REGEX.test(form.phone.trim())) {
      next.phone = 'register.errors.phoneInvalid'
    }
    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setStatus('saving')
    try {
      await updateProfile(form)
      setStatus('saved')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className={styles.page} aria-labelledby="profile-title">
      <h1 id="profile-title" className={styles.heading}>
        {t('profile.title')}
      </h1>

      <div className={styles.card}>
        <div className={styles.identity}>
          <span className={styles.avatar} aria-hidden="true">
            {initials}
          </span>
          <div>
            <h2 className={styles.name}>
              {user.firstName} {user.lastName}
            </h2>
            <p className={styles.email}>{user.email}</p>
            <span className={styles.role}>{t(`profile.roles.${user.role}`)}</span>
          </div>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <h2 className={styles.subheading}>{t('profile.personalData')}</h2>

          <div className={styles.row}>
            <Input
              label={t('register.firstName.label')}
              icon={UserIcon}
              name="firstName"
              autoComplete="given-name"
              value={form.firstName}
              onChange={handleChange}
              error={errors.firstName && t(errors.firstName)}
            />
            <Input
              label={t('register.lastName.label')}
              icon={UserIcon}
              name="lastName"
              autoComplete="family-name"
              value={form.lastName}
              onChange={handleChange}
              error={errors.lastName && t(errors.lastName)}
            />
          </div>

          <Input
            label={t('profile.email')}
            icon={MailIcon}
            type="email"
            value={user.email}
            readOnly
            hint={t('profile.emailHint')}
          />

          <Input
            label={`${t('register.phone.label')} ${t('register.optional')}`}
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
              label={`${t('register.country.label')} ${t('register.optional')}`}
              name="country"
              autoComplete="country-name"
              placeholder={t('register.country.placeholder')}
              value={form.country}
              onChange={handleChange}
            />
            <Input
              label={`${t('register.city.label')} ${t('register.optional')}`}
              name="city"
              autoComplete="address-level2"
              placeholder={t('register.city.placeholder')}
              value={form.city}
              onChange={handleChange}
            />
          </div>

          {status === 'saved' && (
            <p className={styles.success} role="status">
              {t('profile.saved')}
            </p>
          )}
          {status === 'error' && (
            <p className={styles.error} role="alert">
              {t('profile.saveError')}
            </p>
          )}

          <Button
            type="submit"
            className={styles.save}
            disabled={status === 'saving'}
          >
            {status === 'saving' ? t('profile.saving') : t('profile.save')}
          </Button>
        </form>
      </div>
    </section>
  )
}
