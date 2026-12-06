// Simula la latencia de una API real
export const delay = (ms = 500) =>
  new Promise((resolve) => setTimeout(resolve, ms))
