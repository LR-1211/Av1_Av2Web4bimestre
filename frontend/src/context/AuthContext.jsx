import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setUnauthorizedHandler, tokenStore } from "../services/api.js";
import { useToast } from "./ToastContext.jsx";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // verificando token salvo

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // Sessão expirada/inválida detectada em qualquer chamada autenticada
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (tokenStore.get()) {
        logout();
        toast.error("Sua sessão expirou. Faça login novamente.");
      }
    });
  }, [logout, toast]);

  // Ao abrir o app, valida o token salvo
  useEffect(() => {
    let active = true;
    async function check() {
      if (!tokenStore.get()) {
        setLoading(false);
        return;
      }
      try {
        const me = await api.me();
        if (active) setUser(me);
      } catch {
        tokenStore.clear();
      } finally {
        if (active) setLoading(false);
      }
    }
    check();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, senha) => {
    const { token, usuario } = await api.login({ email, senha });
    tokenStore.set(token);
    setUser(usuario);
    return usuario;
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
