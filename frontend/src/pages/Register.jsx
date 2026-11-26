import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Field from "../components/Field.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api, getErrorMessage } from "../services/api.js";

export default function Register() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nome: "", email: "", senha: "", confirmar: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setApiError("");
    const errs = {};
    if (form.nome.trim().length < 2) errs.nome = "Informe seu nome";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "E-mail inválido";
    if (form.senha.length < 6) errs.senha = "A senha deve ter ao menos 6 caracteres";
    if (form.confirmar !== form.senha) errs.confirmar = "As senhas não conferem";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      await api.register({ nome: form.nome.trim(), email: form.email.trim(), senha: form.senha });
      toast.success("Cadastro realizado! Faça login para continuar.");
      navigate("/login", { replace: true });
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-900/15 md:min-h-[600px] md:grid-cols-[0.95fr_1.05fr]">
        <aside className="auth-shell auth-grid relative hidden flex-col justify-between overflow-hidden p-10 text-white md:flex">
          <div className="absolute -bottom-16 -right-12 text-[20rem] leading-none text-white/[0.045]">⚙</div>
          <div className="relative flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-red-600 text-2xl">⚙</span><span className="display-font text-2xl font-bold uppercase tracking-wide">Oficinas</span></div>
          <div className="relative max-w-sm">
            <span className="mb-4 block h-1 w-12 rounded-full bg-red-500" />
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-red-300">Entre para o time</p>
            <h2 className="display-font text-5xl font-extrabold uppercase leading-[0.95]">Faça. Aprenda. Evolua.</h2>
            <p className="mt-5 text-sm leading-6 text-slate-300">Crie sua conta e descubra oficinas feitas para tirar ideias do papel.</p>
          </div>
          <p className="relative text-xs font-medium uppercase tracking-[0.16em] text-slate-500">Conhecimento em movimento</p>
        </aside>
        <form onSubmit={onSubmit} className="flex flex-col justify-center space-y-4 p-7 sm:p-10" noValidate>
        <div className="mb-2">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-red-700 md:hidden"><span className="text-base">⚙</span> Oficinas na prática</div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-red-700">Comece agora</p>
          <h1 className="display-font text-4xl font-bold uppercase text-slate-900">Crie sua conta.</h1>
          <p className="mt-1 text-sm text-slate-500">Cadastre-se para participar das oficinas.</p>
        </div>
        <Field label="Nome" id="nome" value={form.nome} onChange={set("nome")} error={errors.nome} />
        <Field label="E-mail" id="email" type="email" value={form.email} onChange={set("email")} error={errors.email} />
        <Field label="Senha" id="senha" type="password" value={form.senha} onChange={set("senha")} error={errors.senha} />
        <Field label="Confirmar senha" id="confirmar" type="password" value={form.confirmar} onChange={set("confirmar")} error={errors.confirmar} />
        {apiError && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {apiError}
          </p>
        )}
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/20 hover:bg-red-700 disabled:opacity-50">
          {loading ? "Cadastrando..." : "Cadastrar"}
        </button>
        <p className="text-center text-sm text-slate-500">
          Já tem conta?{" "}
          <Link to="/login" className="font-bold text-red-700 hover:text-red-800 hover:underline">
            Entrar
          </Link>
        </p>
        </form>
      </div>
    </div>
  );
}
