import { useEffect } from 'react'
import AOS from 'aos'
import 'aos/dist/aos.css'

// Animación sutil de entrada (AOS) para las vistas públicas: landing, login y registro.
// Se desactiva si el usuario pidió reducir el movimiento.
export const useScrollReveal = () => {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    AOS.init({ duration: 600, easing: 'ease-out', once: true, offset: 60, disable: reduce })
  }, [])
}
