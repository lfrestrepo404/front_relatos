import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

// Formatos numéricos según el idioma activo: $44.900 (es) / $44,900 (en)
export const useFormatters = () => {
  const { i18n } = useTranslation()

  return useMemo(() => {
    const locale = i18n.language === 'en' ? 'en-US' : 'es-CO'
    const numberFormat = new Intl.NumberFormat(locale)
    const dateFormat = new Intl.DateTimeFormat(locale, {
      dateStyle: 'long',
      timeZone: 'UTC', // las fechas del mock son 'YYYY-MM-DD' (UTC)
    })
    const dateTimeFormat = new Intl.DateTimeFormat(locale, {
      dateStyle: 'long',
      timeStyle: 'short',
    })
    return {
      dateTime: (iso) => dateTimeFormat.format(new Date(iso)),
      date: (iso) => dateFormat.format(new Date(iso)),
      number: (value) => numberFormat.format(value),
      price: (value) => `$${numberFormat.format(value)}`,
      rating: (value) => value.toFixed(1),
    }
  }, [i18n.language])
}
