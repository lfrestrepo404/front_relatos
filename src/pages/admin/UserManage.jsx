import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../hooks/useAuth'
import { useAsync } from '../../hooks/useAsync'
import { useFormatters } from '../../hooks/useFormatters'
import { getAdminUser, getAuditLog, updateUser } from '../../services/adminUsersService'
import { DEFAULT_STAFF_PERMISSIONS, MODULES, ROLES } from '../../utils/permissions'
import { Button } from '../../components/common/Button'
import { ChevronLeftIcon } from '../../components/common/Icons'
import { RoleBadge } from '../../components/admin/RoleBadge'
import styles from './Admin.module.css'
import local from './UserManage.module.css'

// Detalle del usuario: asignar rol, permisos y estado (RF-03, CU-03)
export const UserManage = () => {
  const { id } = useParams()
  const load = useCallback(async () => {
    const [user, log] = await Promise.all([getAdminUser(id), getAuditLog(id)])
    return { user, log }
  }, [id])
  const { data, loading, error, reload } = useAsync(load)
  const { t } = useTranslation()

  const back = (
    <Link className={styles.back} to="/admin/usuarios">
      <ChevronLeftIcon />
      {t('admin.users.backToList')}
    </Link>
  )

  if (loading) return <p className={styles.status} role="status">{t('admin.loading')}</p>
  if (error || !data) {
    return (
      <div className={styles.page}>
        {back}
        <p className={styles.status} role="alert">{t('admin.users.notFound')}</p>
      </div>
    )
  }
  // key: reinicia el formulario al cambiar de usuario
  return (
    <Editor
      key={data.user.id}
      user={data.user}
      log={data.log}
      back={back}
      reload={reload}
    />
  )
}

const Editor = ({ user, log, back, reload }) => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const { user: operator } = useAuth()
  const [role, setRole] = useState(user.role)
  const [active, setActive] = useState(user.active)
  const [permissions, setPermissions] = useState(user.permissions ?? DEFAULT_STAFF_PERMISSIONS)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)

  const isSelf = user.id === operator.id
  const operatorIsAdmin = operator.role === 'admin'
  // Solo un administrador puede tocar cuentas de administrador (CU-03)
  const locked = isSelf || (!operatorIsAdmin && user.role === 'admin')
  const lockedReason = isSelf ? 'admin.users.selfNote' : 'admin.users.adminOnlyNote'

  const togglePermission = (module) =>
    setPermissions((current) =>
      current.includes(module) ? current.filter((m) => m !== module) : [...current, module],
    )

  const handleSave = async () => {
    setSaving(true)
    setFeedback(null)
    try {
      await updateUser(operator, user.id, { role, permissions, active })
      setFeedback({ key: 'admin.users.saved', error: false })
      reload()
    } catch (err) {
      const known = ['SELF_CHANGE', 'LAST_ADMIN', 'INSUFFICIENT_PERMISSIONS', 'NO_CHANGES']
      setFeedback({
        key: `admin.users.errors.${known.includes(err.code) ? err.code : 'generic'}`,
        error: true,
      })
    } finally {
      setSaving(false)
    }
  }

  const fieldValue = (field, value) => {
    if (field === 'role') return t(`profile.roles.${value}`)
    if (field === 'active') return t(value ? 'admin.catalog.active' : 'admin.users.disabled')
    return (value ?? []).map((m) => t(`admin.users.modules.${m}`)).join(', ') || '—'
  }

  return (
    <div className={styles.page}>
      {back}
      <header className={local.top}>
        <div>
          <h1 className={styles.heading}>
            {user.firstName} {user.lastName}
          </h1>
          <p className={styles.subtitle}>{user.email}</p>
        </div>
        <RoleBadge role={user.role} />
      </header>

      {feedback && (
        <p
          className={`${styles.feedback} ${feedback.error ? styles.feedbackError : ''}`}
          role={feedback.error ? 'alert' : 'status'}
        >
          {t(feedback.key)}
        </p>
      )}

      <div className={local.layout}>
        <div className={local.main}>
          <section className={styles.card} aria-labelledby="role-title">
            <h2 id="role-title">{t('admin.users.roleAndAccess')}</h2>
            {locked && <p className={local.lockNote}>{t(lockedReason)}</p>}

            <fieldset className={local.roles} disabled={locked || saving}>
              <legend className="sr-only">{t('admin.users.role')}</legend>
              {ROLES.map((r) => (
                <label
                  key={r}
                  className={`${local.roleOption} ${role === r ? local.roleOn : ''}`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r}
                    checked={role === r}
                    disabled={r === 'admin' && !operatorIsAdmin}
                    onChange={() => setRole(r)}
                  />
                  <span>
                    <strong>{t(`profile.roles.${r}`)}</strong>
                    <span className={local.roleDesc}>{t(`admin.users.roleDesc.${r}`)}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            {role !== 'cliente' && (
              <fieldset className={local.permissions} disabled={locked || saving || role === 'admin'}>
                <legend>{t('admin.users.permissions')}</legend>
                {role === 'admin' && <p className={local.lockNote}>{t('admin.users.allAccess')}</p>}
                {MODULES.map((module) => (
                  <label key={module} className={local.check}>
                    <input
                      type="checkbox"
                      checked={role === 'admin' || permissions.includes(module)}
                      onChange={() => togglePermission(module)}
                    />
                    {t(`admin.users.modules.${module}`)}
                  </label>
                ))}
              </fieldset>
            )}

            <label className={`${local.check} ${local.switch}`}>
              <input
                type="checkbox"
                checked={active}
                disabled={locked || saving}
                onChange={(event) => setActive(event.target.checked)}
              />
              <span>
                <strong>{t('admin.users.accountActive')}</strong>
                <span className={local.roleDesc}>{t('admin.users.accountActiveHint')}</span>
              </span>
            </label>

            <div className={local.actions}>
              <Button onClick={handleSave} disabled={locked || saving}>
                {saving ? t('admin.bookForm.saving') : t('admin.users.save')}
              </Button>
            </div>
          </section>

          <section className={styles.card} aria-labelledby="data-title">
            <h2 id="data-title">{t('admin.users.data')}</h2>
            <dl className={local.facts}>
              <div>
                <dt>{t('admin.users.phone')}</dt>
                <dd>{user.phone || '—'}</dd>
              </div>
              <div>
                <dt>{t('admin.users.location')}</dt>
                <dd>{[user.city, user.country].filter(Boolean).join(', ') || '—'}</dd>
              </div>
              <div>
                <dt>{t('admin.users.since')}</dt>
                <dd>{user.createdAt ? fmt.date(user.createdAt) : '—'}</dd>
              </div>
              <div>
                <dt>{t('admin.users.orders')}</dt>
                <dd>{user.orders}</dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className={styles.card} aria-labelledby="audit-title">
          <h2 id="audit-title">{t('admin.users.history')}</h2>
          {log.length === 0 ? (
            <p className={local.lockNote}>{t('admin.users.noHistory')}</p>
          ) : (
            <ol className={local.timeline}>
              {log.map((entry) => (
                <li key={entry.id}>
                  <strong>{t('admin.users.changedBy', { name: entry.byName })}</strong>
                  <span className={local.roleDesc}>{fmt.dateTime(entry.at)}</span>
                  {entry.changes.map((change) => (
                    <span key={change.field} className={local.change}>
                      {t(`admin.users.fields.${change.field}`)}: {fieldValue(change.field, change.from)} →{' '}
                      {fieldValue(change.field, change.to)}
                    </span>
                  ))}
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </div>
  )
}
