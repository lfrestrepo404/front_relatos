import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAsync } from '../../hooks/useAsync'
import { useFormatters } from '../../hooks/useFormatters'
import { getAdminUsers } from '../../services/adminUsersService'
import { StatCard } from '../../components/admin/StatCard'
import { EditIcon } from '../../components/common/Icons'
import { RoleBadge } from '../../components/admin/RoleBadge'
import styles from './Admin.module.css'
import local from './Users.module.css'

const FILTERS = ['all', 'cliente', 'personal', 'admin', 'inactive']
const PAGE_SIZE = 10

// Gestión de usuarios y roles: consulta del listado (RF-03)
export const AdminUsers = () => {
  const { t } = useTranslation()
  const fmt = useFormatters()
  const { data: users, loading, error } = useAsync(getAdminUsers)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  if (loading) return <p className={styles.status} role="status">{t('admin.loading')}</p>
  if (error) return <p className={styles.status} role="alert">{t('admin.error')}</p>

  const matches = (user, key) =>
    key === 'all' ? true : key === 'inactive' ? !user.active : user.role === key
  const countOf = (key) => users.filter((u) => matches(u, key)).length
  const text = query.trim().toLowerCase()
  const filtered = users.filter(
    (u) =>
      matches(u, filter) &&
      (!text ||
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(text) ||
        u.email.toLowerCase().includes(text)),
  )
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.heading}>{t('admin.users.title')}</h1>
        <p className={styles.subtitle}>{t('admin.users.subtitle')}</p>
      </header>

      <section className={local.stats} aria-label={t('admin.dashboard.summary')}>
        <StatCard label={t('admin.users.total')} value={fmt.number(users.length)} />
        <StatCard
          label={t('admin.users.team')}
          value={fmt.number(countOf('personal') + countOf('admin'))}
          hint={t('admin.users.teamHint', { staff: countOf('personal'), admins: countOf('admin') })}
        />
        <StatCard
          label={t('admin.users.inactive')}
          value={fmt.number(countOf('inactive'))}
          tone={countOf('inactive') > 0 ? 'warn' : 'neutral'}
        />
      </section>

      <div className={styles.toolbar}>
        <input
          type="search"
          className={styles.search}
          placeholder={t('admin.users.search')}
          aria-label={t('admin.users.search')}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
        />
        <div className={styles.chips} role="group" aria-label={t('admin.users.filterLabel')}>
          {FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              className={`${styles.chip} ${filter === key ? styles.chipOn : ''}`}
              aria-pressed={filter === key}
              onClick={() => {
                setFilter(key)
                setPage(1)
              }}
            >
              {t(`admin.users.filters.${key}`)}
              <span className={styles.count}>{countOf(key)}</span>
            </button>
          ))}
        </div>
      </div>

      <section className={styles.card} aria-label={t('admin.users.title')}>
        {rows.length === 0 ? (
          <p className={styles.empty}>{t('admin.users.empty')}</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">{t('admin.users.user')}</th>
                  <th scope="col">{t('admin.users.role')}</th>
                  <th scope="col">{t('admin.users.state')}</th>
                  <th scope="col" className={styles.right}>{t('admin.users.orders')}</th>
                  <th scope="col">{t('admin.users.since')}</th>
                  <th scope="col" className={styles.right}>{t('admin.catalog.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((user) => (
                  <tr key={user.id} className={user.active ? '' : local.inactive}>
                    <th scope="row">
                      <div className={local.person}>
                        <span className={local.avatar} aria-hidden="true">
                          {user.firstName[0]}
                          {user.lastName[0]}
                        </span>
                        <div>
                          <Link className={styles.rowLink} to={`/admin/usuarios/${user.id}`}>
                            {user.firstName} {user.lastName}
                          </Link>
                          <span className={local.email}>{user.email}</span>
                        </div>
                      </div>
                    </th>
                    <td>
                      <RoleBadge role={user.role} />
                    </td>
                    <td>
                      <span className={`${styles.pill} ${user.active ? styles.pillOk : styles.pillOff}`}>
                        {t(user.active ? 'admin.catalog.active' : 'admin.users.disabled')}
                      </span>
                    </td>
                    <td className={styles.right}>{user.orders}</td>
                    <td>{user.createdAt ? fmt.date(user.createdAt) : '—'}</td>
                    <td className={styles.right}>
                      <div className={styles.actions}>
                        <Link
                          className={styles.iconBtn}
                          to={`/admin/usuarios/${user.id}`}
                          aria-label={t('admin.users.manage')}
                          title={t('admin.users.manage')}
                        >
                          <EditIcon />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className={styles.pager}>
            <span>{t('admin.orders.page', { current, pages })}</span>
            <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>
              {t('admin.orders.prev')}
            </button>
            <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)}>
              {t('admin.orders.next')}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
