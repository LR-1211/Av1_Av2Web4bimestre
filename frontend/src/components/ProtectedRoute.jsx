import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Spinner } from "./Feedback.jsx";

// Protege páginas que exigem login e, opcionalmente, um perfil.
// Complementa (não substitui) a proteção feita pela API.
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner label="Verificando sessão..." />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  if (roles && !roles.includes(user.perfil)) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-2xl font-bold">Acesso negado</p>
        <p className="mt-2 text-slate-500">Você não tem permissão para acessar esta página.</p>
      </div>
    );
  }
  return children;
}
