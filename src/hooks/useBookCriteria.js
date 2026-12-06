import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  EMPTY_CRITERIA,
  countActiveFilters,
  hasCriteria,
  parseCriteria,
  toSearchParams,
} from '../utils/bookCriteria'

// Búsqueda + filtros en la URL. Los resultados se muestran siempre en "/"
export const useBookCriteria = () => {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const criteria = useMemo(() => parseCriteria(params), [params])

  const apply = (next) => {
    const query = toSearchParams({ ...criteria, ...next }).toString()
    navigate(query ? `/?${query}` : '/')
  }

  return {
    criteria,
    active: hasCriteria(criteria),
    activeFilters: countActiveFilters(criteria),
    apply,
    // Quita filtros y orden, conserva el texto buscado
    clearFilters: () => apply({ ...EMPTY_CRITERIA, q: criteria.q }),
    // Quita todo
    clearAll: () => navigate('/'),
  }
}
