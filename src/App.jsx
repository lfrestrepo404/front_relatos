import { AppRouter } from './routes/AppRouter'
import { CartProvider } from './context/CartProvider'
import { useAuth } from './hooks/useAuth'

function App() {
  const { user } = useAuth()

  // key: el carrito se reinicia al cambiar de usuario
  return (
    <CartProvider key={user?.id ?? 'guest'} userId={user?.id}>
      <AppRouter />
    </CartProvider>
  )
}

export default App
