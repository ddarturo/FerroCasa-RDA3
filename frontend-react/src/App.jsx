import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './controllers/ToastContext.jsx';
import { AuthProvider } from './controllers/AuthContext.jsx';
import { CartProvider } from './controllers/CartContext.jsx';
import { StoreProvider } from './controllers/StoreContext.jsx';
import { AppRouter } from './routes/AppRouter.jsx';

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <AuthProvider>
          <StoreProvider>
            <CartProvider>
              <AppRouter />
            </CartProvider>
          </StoreProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
