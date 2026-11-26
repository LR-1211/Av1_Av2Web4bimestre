import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Field from "../components/Field.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/";
  if (user) return <Navigate to={from} replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email || !senha) return setError("Informe e-mail e senha");
    setLoading(true);
    try {
      await login(email, senha);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-900/15 md:min-h-[550px] md:grid-cols-[0.95fr_1.05fr]">
        <aside className="auth-shell auth-grid relative hidden flex-col justify-between overflow-hidden p-10 text-white md:flex">
          <div className="absolute -bottom-16 -right-12 text-[20rem] leading-none text-white/[0.045]">⚙</div>
          <div className="relative flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-red-600 text-2xl">⚙</span><span className="display-font text-2xl font-bold uppercase tracking-wide">Oficinas</span></div>
          <div className="relative max-w-sm">
            <span className="mb-4 block h-1 w-12 rounded-full bg-red-500" />
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-red-300">Aprender fazendo</p>
            <h2 className="display-font text-5xl font-extrabold uppercase leading-[0.95]">Sua próxima habilidade começa aqui.</h2>
            <p className="mt-5 text-sm leading-6 text-slate-300">Conecte-se a experiências práticas, gente que faz e novas possibilidades.</p>
          </div>
          <p className="relative text-xs font-medium uppercase tracking-[0.16em] text-slate-500">Conhecimento em movimento</p>
        </aside>
        <form onSubmit={onSubmit} className="flex flex-col justify-center space-y-5 p-7 sm:p-10" noValidate>
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-red-700 md:hidden"><span className="text-base">⚙</span> Oficinas na prática</div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-red-700">Acesso à plataforma</p>
          <h1 className="display-font text-4xl font-bold uppercase text-slate-900">Bom ter você de volta.</h1>
          <p className="mt-1 text-sm text-slate-500">Entre para ver e se inscrever nas oficinas.</p>
        </div>
        <Field label="E-mail" id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Senha" id="senha" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/20 hover:bg-red-700 disabled:opacity-50">
          {loading ? "Entrando..." : "Entrar"}
        </button>
        <p className="text-center text-sm text-slate-500">
          Não tem conta?{" "}
          <Link to="/register" className="font-bold text-red-700 hover:text-red-800 hover:underline">
            Cadastre-se
          </Link>
        </p>
        </form>
      </div>
    </div>
  );
}
