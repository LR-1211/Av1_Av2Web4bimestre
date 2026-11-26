import { useEffect, useState } from "react";
import Modal from "./Modal.jsx";
import { Spinner, EmptyState, ErrorState } from "./Feedback.jsx";
import { api, getErrorMessage } from "../services/api.js";
import { formatDate } from "../utils.js";

export default function EnrollmentsModal({ workshop, onClose }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await api.workshopEnrollments(workshop.id));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workshop.id]);

  return (
    <Modal title={`Inscritos — ${workshop.titulo}`} onClose={onClose}>
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState title="Nenhum inscrito ainda" description="Quando alguém se inscrever, aparecerá aqui." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((i) => (
            <li key={i.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-medium">{i.user.nome}</p>
                <p className="text-slate-500">{i.user.email}</p>
              </div>
              <span className="text-xs text-slate-400">{formatDate(i.criadoEm)}</span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
