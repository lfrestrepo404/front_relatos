// Usuarios de prueba (SOLO mock). Con la API real, las contraseñas nunca viajan ni se guardan en el front.
// Roles: 'cliente' | 'admin' (RF-03). Los permisos finales aún no están definidos por el negocio.
export const seedUsers = [
  {
    id: 1,
    firstName: 'Lucía',
    lastName: 'Mendoza',
    email: 'lector@relatos.com',
    password: 'Lector123!',
    phone: '3001234567',
    country: 'Colombia',
    city: 'Medellín',
    role: 'cliente',
    language: 'es',
  },
  {
    id: 2,
    firstName: 'Admin',
    lastName: 'Relatos',
    email: 'admin@relatos.com',
    password: 'Admin123!',
    phone: '',
    country: 'Colombia',
    city: 'Bogotá',
    role: 'admin',
    language: 'es',
  },
]
