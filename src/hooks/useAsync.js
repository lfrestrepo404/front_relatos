import { useCallback, useEffect, useState } from 'react'

// Carga datos asíncronos. `load` debe ser estable (módulo o useCallback).
// `reload()` vuelve a pedirlos sin mostrar el estado de carga otra vez.
export const useAsync = (load) => {
  const [state, setState] = useState({ data: null, loading: true, error: false })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    load()
      .then((data) => active && setState({ data, loading: false, error: false }))
      .catch(() => active && setState({ data: null, loading: false, error: true }))
    return () => {
      active = false
    }
  }, [load, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { ...state, reload }
}
