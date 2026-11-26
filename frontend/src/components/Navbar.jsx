import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const link = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? "bg-red-600 text-white shadow-sm" : "text-slate-300 hover:bg-white/10 hover:text-white"
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#202225] shadow-lg shadow-black/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <NavLink to="/" className="flex items-center gap-3" aria-label="Oficinas, início">
          <span className="grid size-10 place-items-center rounded-xl bg-red-600 text-xl text-white shadow-lg shadow-red-950/30">⚙</span>
          <span className="leading-tight">
            <span className="display-font block text-xl font-bold uppercase tracking-wide text-white">Oficinas</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">na prática</span>
          </span>
        </NavLink>

        <button
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10 sm:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Abrir menu"
        >
          ☰
        </button>

        <nav
          className={`${open ? "flex" : "hidden"} absolute left-0 right-0 top-full z-40 flex-col gap-1 border-b border-white/10 bg-[#202225] p-4 sm:static sm:flex sm:flex-row sm:items-center sm:gap-2 sm:border-0 sm:bg-transparent sm:p-0`}
          onClick={() => setOpen(false)}
        >
          <NavLink to="/" end className={link}>
            Oficinas
          </NavLink>
          {user.perfil === "USER" && (
            <NavLink to="/minhas-inscricoes" className={link}>
              Minhas inscrições
            </NavLink>
          )}
          <span className="px-3 py-2 text-sm text-slate-300 sm:ml-3">
            {user.nome}{" "}
            <span className="ml-1 rounded-full border border-white/10 bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-200">
              {user.perfil}
            </span>
          </span>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-white/15 px-3 py-2 text-sm font-semibold text-slate-200 hover:border-red-400 hover:bg-red-600 hover:text-white"
          >
            Sair
          </button>
        </nav>
      </div>
    </header>
  );
}
