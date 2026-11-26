import { useState } from "react";
import Modal from "./Modal.jsx";
import Field from "./Field.jsx";
import { api, getErrorMessage } from "../services/api.js";
import { toLocalInput } from "../utils.js";

const empty = { titulo: "", descricao: "", data: "", local: "", capacidade: "" };

export default function WorkshopFormModal({ workshop, onClose, onSaved }) {
  const editing = Boolean(workshop?.id);
  const [form, setForm] = useState(
    editing
      ? {
          titulo: workshop.titulo,
          descricao: workshop.descricao || "",
          data: toLocalInput(workshop.data),
          local: workshop.local,
          capacidade: String(workshop.capacidade),
        }
      : empty
  );
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (form.titulo.trim().length < 3) e.titulo = "Informe ao menos 3 caracteres";
    if (!form.data) e.data = "Informe a data e hora";
    if (form.local.trim().length < 2) e.local = "Informe o local";
    const cap = Number(form.capacidade);
    if (!Number.isInteger(cap) || cap < 1) e.capacidade = "Capacidade deve ser um inteiro maior que 0";
    return e;
  };

  async function onSubmit(ev) {
    ev.preventDefault();
    setApiError("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    const body = {
      titulo: form.titulo.trim(),
      descricao: form.descricao.trim() || undefined,
      data: new Date(form.data).toISOString(),
      local: form.local.trim(),
      capacidade: Number(form.capacidade),
    };

    setSaving(true);
    try {
      if (editing) await api.updateWorkshop(workshop.id, body);
      else await api.createWorkshop(body);
      onSaved(editing ? "Oficina atualizada com sucesso" : "Oficina criada com sucesso");
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={editing ? "Editar oficina" : "Nova oficina"} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Título" id="titulo" value={form.titulo} onChange={set("titulo")} error={errors.titulo} />
        <Field
          label="Descrição (opcional)"
          id="descricao"
          as="textarea"
          rows={3}
          value={form.descricao}
          onChange={set("descricao")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Data e hora"
            id="data"
            type="datetime-local"
            value={form.data}
            onChange={set("data")}
            error={errors.data}
          />
          <Field
            label="Capacidade"
            id="capacidade"
            type="number"
            min="1"
            value={form.capacidade}
            onChange={set("capacidade")}
            error={errors.capacidade}
          />
        </div>
        <Field label="Local" id="local" value={form.local} onChange={set("local")} error={errors.local} />

        {apiError && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {apiError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {saving ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
