import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

const publicUser = (u) => ({
  id: u.id,
  nome: u.nome,
  email: u.email,
  perfil: u.perfil,
});

export const register = async ({ nome, email, senha }) => {
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new AppError(409, "E-mail já cadastrado");

  const senhaHash = await bcrypt.hash(senha, 10);
  // Perfil sempre USER no cadastro público; ADMIN só via seed
  const user = await prisma.user.create({
    data: { nome, email, senhaHash, perfil: "USER" },
  });
  return publicUser(user);
};

export const login = async ({ email, senha }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  const ok = user && (await bcrypt.compare(senha, user.senhaHash));
  if (!ok) throw new AppError(401, "E-mail ou senha inválidos");

  const token = jwt.sign({ perfil: user.perfil }, process.env.JWT_SECRET, {
    subject: String(user.id),
    expiresIn: process.env.JWT_EXPIRES_IN || "2h",
  });
  return { token, usuario: publicUser(user) };
};

export const me = async (id) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError(404, "Usuário não encontrado");
  return publicUser(user);
};
