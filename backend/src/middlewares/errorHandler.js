import { AppError } from "../utils/AppError.js";

export const notFound = (_req, _res, next) =>
  next(new AppError(404, "Rota não encontrada"));

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res
      .status(err.status)
      .json({ erro: err.message, ...(err.details && { detalhes: err.details }) });
  }

  // JSON malformado no body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido" });
  }

  // Erros conhecidos do Prisma
  if (err.code === "P2002") {
    return res.status(409).json({ erro: "Registro já existe" });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ erro: "Registro não encontrado" });
  }
  if (err.code === "P2034") {
    return res
      .status(409)
      .json({ erro: "Muitas requisições simultâneas. Tente novamente." });
  }

  console.error(err);
  res.status(500).json({ erro: "Erro interno do servidor" });
};
