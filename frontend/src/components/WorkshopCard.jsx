import { formatDate } from "../utils.js";

export default function WorkshopCard({
  workshop: w,
  isAdmin,
  enrolled,
  busy,
  onEnroll,
  onCancel,
  onEdit,
  onDelete,
  onViewEnrollments,
}) {
  const past = new Date(w.data) < new Date();
  const full = w.vagasRestantes <= 0;

  return (
    <article className="workshop-card relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-700 via-red-500 to-orange-400" />
      <div className="flex items-start justify-between gap-2">
        <h3 className="display-font text-2xl font-bold leading-tight text-slate-800">{w.titulo}</h3>
        {past ? (
          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
            Encerrada
          </span>
        ) : full ? (
          <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
            Esgotada
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
            Vagas abertas
          </span>
        )}
      </div>

      {w.descricao && <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{w.descricao}</p>}

      <dl className="mt-4 space-y-2.5 rounded-xl bg-stone-100/80 p-3.5 text-sm text-slate-600">
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 font-semibold text-slate-500">Quando</dt>
          <dd className="font-medium text-slate-700">{formatDate(w.data)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 font-semibold text-slate-500">Local</dt>
          <dd className="font-medium text-slate-700">{w.local}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-16 shrink-0 font-semibold text-slate-500">Vagas</dt>
          <dd className="font-medium text-slate-700">
            {w.inscritos}/{w.capacidade} ({Math.max(w.vagasRestantes, 0)} restantes)
          </dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {isAdmin ? (
          <>
            <button
              onClick={() => onViewEnrollments(w)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:border-slate-500 hover:bg-slate-100"
            >
              Inscritos
            </button>
            <button
              onClick={() => onEdit(w)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:border-slate-500 hover:bg-slate-100"
            >
              Editar
            </button>
            <button
              onClick={() => onDelete(w)}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-700 hover:border-red-400 hover:bg-red-50"
            >
              Excluir
            </button>
          </>
        ) : enrolled ? (
          <button
            onClick={() => onCancel(w)}
            disabled={busy}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-700 hover:border-red-400 hover:bg-red-50 disabled:opacity-50"
          >
            {busy ? "Aguarde..." : "Cancelar inscrição"}
          </button>
        ) : (
          <button
            onClick={() => onEnroll(w)}
            disabled={busy || full || past}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm shadow-red-900/20 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Aguarde..." : "Inscrever-se"}
          </button>
        )}
      </div>
    </article>
  );
}
