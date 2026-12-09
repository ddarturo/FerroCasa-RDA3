import { useContext } from 'react';
import { ToastContext, AuthContext, CartContext, StoreContext } from './contexts.js';

export function useToast() {
  return useContext(ToastContext);
}

export function useAuth() {
  return useContext(AuthContext);
}

export function useCart() {
  return useContext(CartContext);
}

export function useStore() {
  return useContext(StoreContext);
}
