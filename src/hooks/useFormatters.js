import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

// Formatos numéricos según el idioma activo: $44.900 (es) / $44,900 (en)
export const useFormatters = () => {
  const { i18n } = useTranslation()

  return useMemo(() => {
    const locale = i18n.language === 'en' ? 'en-US' : 'es-CO'
    const numberFormat = new Intl.NumberFormat(locale)
    return {
      number: (value) => numberFormat.format(value),
      price: (value) => `$${numberFormat.format(value)}`,
      rating: (value) => value.toFixed(1),
    }
  }, [i18n.language])
}
