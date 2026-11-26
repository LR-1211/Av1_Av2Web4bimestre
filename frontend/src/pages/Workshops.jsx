import { useCallback, useEffect, useState } from "react";
import WorkshopCard from "../components/WorkshopCard.jsx";
import WorkshopFormModal from "../components/WorkshopFormModal.jsx";
import EnrollmentsModal from "../components/EnrollmentsModal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { Spinner, EmptyState, ErrorState } from "../components/Feedback.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api, getErrorMessage } from "../services/api.js";

export default function Workshops() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user.perfil === "ADMIN";

  const [workshops, setWorkshops] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const [formTarget, setFormTarget] = useState(null); // {} = nova, objeto = edição
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [list, mine] = await Promise.all([
        api.listWorkshops(),
        isAdmin ? Promise.resolve([]) : api.myEnrollments(),
      ]);
      setWorkshops(list);
      setEnrolledIds(new Set(mine.map((m) => m.workshopId)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleEnroll(w) {
    setBusyId(w.id);
    try {
      await api.enroll(w.id);
      toast.success(`Inscrição confirmada em "${w.titulo}"`);
      await load();
    } catch (err) {
      // Inclui o bloqueio da regra de negócio (capacidade atingida, duplicada, etc.)
      toast.error(getErrorMessage(err));
      if (err.status === 409) load();
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(w) {
    setBusyId(w.id);
    try {
      await api.cancelEnrollment(w.id);
      toast.success("Inscrição cancelada");
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await api.deleteWorkshop(deleteTarget.id);
      toast.success("Oficina excluída");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  const handleSaved = (msg) => {
    setFormTarget(null);
    toast.success(msg);
    load();
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-7 sm:py-10">
      <section className="workshop-hero relative isolate mb-8 overflow-hidden rounded-3xl px-6 py-8 text-white shadow-xl shadow-slate-900/15 sm:px-10 sm:py-11">
        <div className="auth-grid absolute inset-0 -z-10 opacity-60" />
        <div className="absolute -right-4 -top-14 -z-10 select-none text-[14rem] leading-none text-white/[0.035] sm:right-12 sm:text-[17rem]">⚙</div>
        <div className="relative max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-red-200">
            <span className="size-2 rounded-full bg-red-500 shadow-[0_0_12px_#ef4444]" />
            Conhecimento que move
          </div>
          <h1 className="display-font text-5xl font-extrabold uppercase leading-[0.92] tracking-wide sm:text-6xl">Mão na massa<span className="text-red-500">.</span></h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
            {isAdmin ? "Organize as próximas experiências, abra novas turmas e acompanhe quem já garantiu uma vaga." : "Aprenda fazendo. Escolha sua próxima oficina e transforme curiosidade em habilidade de verdade."}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {isAdmin ? (
              <button onClick={() => setFormTarget({})} className="rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/30 hover:bg-red-500">
                + Criar oficina
              </button>
            ) : (
              <a href="#lista-oficinas" className="rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/30 hover:bg-red-500">
                Explorar oficinas <span aria-hidden="true">↓</span>
              </a>
            )}
            <span className="text-xs font-medium text-slate-400">Aprendizado prático · Comunidade · Experiência</span>
          </div>
        </div>
        <div className="relative mt-8 grid max-w-lg grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:absolute sm:bottom-8 sm:right-9 sm:mt-0 sm:w-56 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <div><p className="display-font text-3xl font-bold text-white">{workshops.length.toString().padStart(2, "0")}</p><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Oficinas</p></div>
          <div><p className="display-font text-3xl font-bold text-red-400">{workshops.filter((w) => w.vagasRestantes > 0 && new Date(w.data) >= new Date()).length.toString().padStart(2, "0")}</p><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Com vagas</p></div>
        </div>
      </section>
      <div id="lista-oficinas" className="mb-5 flex scroll-mt-24 flex-wrap items-end justify-between gap-3">
        <div><p className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-red-700">Programação</p><h2 className="display-font text-3xl font-bold uppercase text-slate-800 sm:text-4xl">Próximas oficinas</h2></div>
        <p className="text-sm text-slate-500">{isAdmin ? "Gerencie as oficinas e acompanhe os inscritos." : "Encontre a experiência certa para você."}</p>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : workshops.length === 0 ? (
        <EmptyState
          title="Nenhuma oficina cadastrada"
          description={isAdmin ? "Crie a primeira oficina para abrir inscrições." : "Volte mais tarde para ver novas oficinas."}
        >
          {isAdmin && (
            <button
              onClick={() => setFormTarget({})}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Criar oficina
            </button>
          )}
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workshops.map((w) => (
            <WorkshopCard
              key={w.id}
              workshop={w}
              isAdmin={isAdmin}
              enrolled={enrolledIds.has(w.id)}
              busy={busyId === w.id}
              onEnroll={handleEnroll}
              onCancel={handleCancel}
              onEdit={setFormTarget}
              onDelete={setDeleteTarget}
              onViewEnrollments={setViewTarget}
            />
          ))}
        </div>
      )}

      {formTarget && (
        <WorkshopFormModal workshop={formTarget} onClose={() => setFormTarget(null)} onSaved={handleSaved} />
      )}
      {viewTarget && <EnrollmentsModal workshop={viewTarget} onClose={() => setViewTarget(null)} />}
      {deleteTarget && (
        <ConfirmDialog
          title="Excluir oficina"
          message={`Tem certeza que deseja excluir "${deleteTarget.titulo}"? As inscrições dela também serão removidas.`}
          confirmLabel="Excluir"
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </main>
  );
}
