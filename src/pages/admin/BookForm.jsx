import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAsync } from '../../hooks/useAsync'
import { getBookForAdmin, saveBook } from '../../services/booksService'
import { BookCover } from '../../components/books/BookCover'
import { Input } from '../../components/common/Input'
import { Button } from '../../components/common/Button'
import { ChevronLeftIcon } from '../../components/common/Icons'
import styles from './Admin.module.css'
import local from './BookForm.module.css'

const GENRES = ['fantasy', 'novel', 'classic', 'romance', 'dystopia']
const EMPTY = {
  title: '',
  author: '',
  genre: 'novel',
  format: 'fisico',
  price: '',
  stock: '',
  releaseDate: '',
  image: '',
  descEs: '',
  descEn: '',
}

const fromBook = (book) => ({
  title: book.title,
  author: book.author,
  genre: book.genre,
  format: book.format,
  price: String(book.price),
  stock: book.stock === null ? '' : String(book.stock),
  releaseDate: book.releaseDate ?? '',
  image: book.image ?? '',
  descEs: book.description?.es ?? '',
  descEn: book.description?.en ?? '',
})

const validate = (form) => {
  const errors = {}
  if (!form.title.trim()) errors.title = 'required'
  if (!form.author.trim()) errors.author = 'required'
  if (!form.releaseDate) errors.releaseDate = 'required'
  if (!(Number(form.price) > 0)) errors.price = 'price'
  if (form.format === 'fisico') {
    const stock = Number(form.stock)
    if (form.stock === '' || !Number.isInteger(stock) || stock < 0) errors.stock = 'stock'
  }
  if (!form.descEs.trim()) errors.descEs = 'required'
  if (form.image.trim() && !/^(https?:\/\/|\/)/i.test(form.image.trim())) errors.image = 'image'
  return errors
}

// Alta y edición de un libro (RF-04)
export const BookForm = () => {
  const { id } = useParams()
  const load = useCallback(() => (id ? getBookForAdmin(id) : Promise.resolve(null)), [id])
  const { data: book, loading, error } = useAsync(load)
  const { t } = useTranslation()

  const back = (
    <Link className={styles.back} to="/admin/catalogo">
      <ChevronLeftIcon />
      {t('admin.catalog.backToList')}
    </Link>
  )

  if (loading) return <p className={styles.status} role="status">{t('admin.loading')}</p>
  if (error) {
    return (
      <div className={styles.page}>
        {back}
        <p className={styles.status} role="alert">{t('admin.catalog.notFound')}</p>
      </div>
    )
  }
  // key: reinicia el formulario al cambiar de libro
  return <Editor key={id ?? 'new'} book={book} back={back} />
}

const Editor = ({ book, back }) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [form, setForm] = useState(book ? fromBook(book) : EMPTY)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  const set = (field) => (event) => {
    setForm((f) => ({ ...f, [field]: event.target.value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }
  const err = (field) => (errors[field] ? t(`admin.bookForm.errors.${errors[field]}`) : undefined)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const next = validate(form)
    setErrors(next)
    setFailed(false)
    if (Object.keys(next).length > 0) return
    setSaving(true)
    try {
      await saveBook({
        id: book?.id,
        ...form,
        description: { es: form.descEs, en: form.descEn },
      })
      navigate('/admin/catalogo', { replace: true })
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  // Vista previa con los datos del formulario
  const preview = {
    ...(book ?? {}),
    title: form.title || t('admin.bookForm.previewTitle'),
    image: form.image.trim() || null,
    cover: book?.cover ?? { from: '#5a4a6e', to: '#2a2036', ink: '#f2e9ff' },
  }

  return (
    <div className={styles.page}>
      {back}
      <header>
        <h1 className={styles.heading}>
          {t(book ? 'admin.bookForm.editTitle' : 'admin.bookForm.newTitle')}
        </h1>
      </header>

      <form className={local.layout} onSubmit={handleSubmit} noValidate>
        <section className={`${styles.card} ${local.fields}`}>
          <Input label={t('admin.bookForm.title')} value={form.title} onChange={set('title')} error={err('title')} />
          <Input label={t('admin.bookForm.author')} value={form.author} onChange={set('author')} error={err('author')} />

          <div className={local.row}>
            <label className={local.select}>
              <span>{t('admin.catalog.genre')}</span>
              <select value={form.genre} onChange={set('genre')}>
                {GENRES.map((g) => (
                  <option key={g} value={g}>{t(`genres.${g}`)}</option>
                ))}
              </select>
            </label>
            <label className={local.select}>
              <span>{t('admin.catalog.format')}</span>
              <select value={form.format} onChange={set('format')}>
                {['fisico', 'digital'].map((f) => (
                  <option key={f} value={f}>{t(`filters.formatOptions.${f}`)}</option>
                ))}
              </select>
            </label>
          </div>

          <div className={local.row}>
            <Input
              label={t('admin.bookForm.price')}
              type="number"
              inputMode="numeric"
              min="0"
              value={form.price}
              onChange={set('price')}
              error={err('price')}
            />
            {form.format === 'fisico' ? (
              <Input
                label={t('admin.bookForm.stock')}
                type="number"
                inputMode="numeric"
                min="0"
                value={form.stock}
                onChange={set('stock')}
                error={err('stock')}
              />
            ) : (
              <p className={local.note}>{t('admin.bookForm.digitalNote')}</p>
            )}
          </div>

          <Input
            label={t('admin.bookForm.releaseDate')}
            type="date"
            value={form.releaseDate}
            onChange={set('releaseDate')}
            error={err('releaseDate')}
          />
          <Input
            label={t('admin.bookForm.image')}
            value={form.image}
            onChange={set('image')}
            error={err('image')}
            hint={t('admin.bookForm.imageHint')}
            placeholder="https://…"
          />

          <label className={local.select}>
            <span>{t('admin.bookForm.descEs')}</span>
            <textarea rows={4} value={form.descEs} onChange={set('descEs')} aria-invalid={Boolean(errors.descEs)} />
            {errors.descEs && <span className={local.error} role="alert">{err('descEs')}</span>}
          </label>
          <label className={local.select}>
            <span>{t('admin.bookForm.descEn')}</span>
            <textarea rows={4} value={form.descEn} onChange={set('descEn')} />
            <span className={local.hint}>{t('admin.bookForm.descEnHint')}</span>
          </label>

          {failed && <p className={`${styles.feedback} ${styles.feedbackError}`} role="alert">{t('admin.bookForm.saveError')}</p>}

          <div className={local.actions}>
            <Button type="submit" disabled={saving}>
              {saving ? t('admin.bookForm.saving') : t('admin.bookForm.save')}
            </Button>
            <Button variant="secondary" disabled={saving} onClick={() => navigate('/admin/catalogo')}>
              {t('order.cancel.back')}
            </Button>
          </div>
        </section>

        <aside className={`${styles.card} ${local.preview}`} aria-label={t('admin.bookForm.preview')}>
          <h2>{t('admin.bookForm.preview')}</h2>
          <BookCover book={preview} size="lg" />
        </aside>
      </form>
    </div>
  )
}
