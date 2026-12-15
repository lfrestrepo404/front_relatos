import { demoCustomers } from './demoSales'

// Cuentas de clientes de DEMOSTRACIÓN para poblar la gestión de usuarios (SOLO
// mock). No pueden iniciar sesión (no tienen contraseña). Con la API real las
// entrega el backend.
const CITIES = ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Bucaramanga', 'Cartagena']

export const demoUsers = demoCustomers.map((customer, index) => {
  const [firstName, ...rest] = customer.name.split(' ')
  const lastName = rest.join(' ')
  const createdAt = new Date()
  createdAt.setDate(createdAt.getDate() - (12 + index * 7))
  return {
    id: customer.id,
    firstName,
    lastName,
    email: `${firstName}.${rest[0] ?? 'cliente'}@example.com`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, ''),
    phone: `30${index}1234567`.slice(0, 10),
    country: 'Colombia',
    city: CITIES[index % CITIES.length],
    role: 'cliente',
    createdAt: createdAt.toISOString(),
    demo: true,
  }
})
