import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";

// Valida o JWT do header Authorization: Bearer <token>
export const authenticate = (req, _res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(new AppError(401, "Token não informado"));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: Number(payload.sub), perfil: payload.perfil };
    next();
  } catch {
    next(new AppError(401, "Token inválido ou expirado"));
  }
};

// Restringe a rota a determinados perfis
export const authorize = (...perfis) => (req, _res, next) => {
  if (!req.user || !perfis.includes(req.user.perfil)) {
    return next(new AppError(403, "Acesso negado para este perfil"));
  }
  next();
};
