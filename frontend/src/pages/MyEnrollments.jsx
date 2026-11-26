import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Spinner, EmptyState, ErrorState } from "../components/Feedback.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api, getErrorMessage } from "../services/api.js";
import { formatDate } from "../utils.js";

export default function MyEnrollments() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await api.myEnrollments());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function cancel(item) {
    setBusyId(item.id);
    try {
      await api.cancelEnrollment(item.workshopId);
      toast.success("Inscrição cancelada");
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-7 sm:py-10">
      <header className="workshop-hero relative mb-7 overflow-hidden rounded-3xl px-6 py-7 text-white shadow-lg shadow-slate-900/10 sm:px-8">
        <div className="auth-grid absolute inset-0 opacity-60" />
        <div className="relative">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-red-300">Sua jornada</p>
          <h1 className="display-font text-4xl font-bold uppercase sm:text-5xl">Minhas inscrições</h1>
          <p className="mt-2 text-sm text-slate-300">Acompanhe as oficinas que você escolheu.</p>
        </div>
      </header>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState title="Você ainda não se inscreveu em nenhuma oficina" description="Veja as oficinas disponíveis e garanta sua vaga.">
          <Link to="/" className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
            Ver oficinas
          </Link>
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-red-200 hover:shadow-md">
              <div>
                <p className="display-font text-2xl font-bold text-slate-800">{i.workshop.titulo}</p>
                <p className="text-sm text-slate-500">
                  {formatDate(i.workshop.data)} · {i.workshop.local}
                </p>
              </div>
              <button
                onClick={() => cancel(i)}
                disabled={busyId === i.id}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-700 hover:border-red-400 hover:bg-red-50 disabled:opacity-50"
              >
                {busyId === i.id ? "Aguarde..." : "Cancelar"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
