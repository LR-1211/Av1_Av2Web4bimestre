import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

// REGRA DE NEGÓCIO PRINCIPAL: impedir inscrição quando a capacidade for atingida.
// Também bloqueia inscrição duplicada e em oficinas já realizadas.
// Feito em transação Serializable para evitar que duas inscrições simultâneas
// ultrapassem a última vaga. No MySQL, conflitos simultâneos podem gerar
// deadlock (P2034); nesse caso a transação é repetida algumas vezes.
const attemptEnroll = (userId, workshopId) =>
  prisma.$transaction(
    async (tx) => {
      const workshop = await tx.workshop.findUnique({
        where: { id: workshopId },
        include: { _count: { select: { inscricoes: true } } },
      });
      if (!workshop) throw new AppError(404, "Oficina não encontrada");

      if (workshop.data < new Date()) {
        throw new AppError(409, "Oficina já realizada; inscrições encerradas");
      }

      const jaInscrito = await tx.enrollment.findUnique({
        where: { userId_workshopId: { userId, workshopId } },
      });
      if (jaInscrito) {
        throw new AppError(409, "Você já está inscrito nesta oficina");
      }

      if (workshop._count.inscricoes >= workshop.capacidade) {
        throw new AppError(409, "Capacidade da oficina atingida");
      }

      return tx.enrollment.create({ data: { userId, workshopId } });
    },
    { isolationLevel: "Serializable" }
  );

export const enroll = async (userId, workshopId) => {
  const MAX_TENTATIVAS = 3;
  for (let i = 1; i <= MAX_TENTATIVAS; i++) {
    try {
      return await attemptEnroll(userId, workshopId);
    } catch (err) {
      const conflito = err.code === "P2034";
      if (!conflito || i === MAX_TENTATIVAS) throw err;
    }
  }
};

export const cancel = async (userId, workshopId) => {
  const found = await prisma.enrollment.findUnique({
    where: { userId_workshopId: { userId, workshopId } },
  });
  if (!found) throw new AppError(404, "Inscrição não encontrada");
  await prisma.enrollment.delete({ where: { id: found.id } });
};

// Cada usuário vê apenas as próprias inscrições
export const listMine = (userId) =>
  prisma.enrollment.findMany({
    where: { userId },
    include: { workshop: true },
    orderBy: { criadoEm: "desc" },
  });

// Admin: lista de inscritos de uma oficina
export const listByWorkshop = async (workshopId) => {
  const w = await prisma.workshop.findUnique({ where: { id: workshopId } });
  if (!w) throw new AppError(404, "Oficina não encontrada");
  const items = await prisma.enrollment.findMany({
    where: { workshopId },
    include: { user: { select: { id: true, nome: true, email: true } } },
    orderBy: { criadoEm: "asc" },
  });
  return items;
};
