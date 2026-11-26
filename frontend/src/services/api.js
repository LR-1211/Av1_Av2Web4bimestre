const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const TOKEN_KEY = "oficinas_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Mensagem completa para exibir ao usuário (inclui erros de validação por campo)
export const getErrorMessage = (err) => {
  if (err instanceof ApiError && err.details?.length) {
    return err.details.map((d) => d.mensagem).join(" · ");
  }
  return err?.message || "Erro inesperado";
};

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente."
    );
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // Sessão inválida/expirada em rota autenticada
    if (res.status === 401 && auth) onUnauthorized();
    throw new ApiError(res.status, data?.erro || "Erro inesperado", data?.detalhes);
  }
  return data;
}

export const api = {
  register: (body) => request("/auth/register", { method: "POST", body, auth: false }),
  login: (body) => request("/auth/login", { method: "POST", body, auth: false }),
  me: () => request("/auth/me"),

  listWorkshops: () => request("/workshops"),
  createWorkshop: (body) => request("/workshops", { method: "POST", body }),
  updateWorkshop: (id, body) => request(`/workshops/${id}`, { method: "PUT", body }),
  deleteWorkshop: (id) => request(`/workshops/${id}`, { method: "DELETE" }),

  enroll: (id) => request(`/workshops/${id}/enrollments`, { method: "POST" }),
  cancelEnrollment: (id) => request(`/workshops/${id}/enrollments`, { method: "DELETE" }),
  myEnrollments: () => request("/enrollments/me"),
  workshopEnrollments: (id) => request(`/workshops/${id}/enrollments`),
};
