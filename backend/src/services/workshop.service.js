import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/AppError.js";

const withVagas = (w) => {
  const { _count, ...rest } = w;
  return {
    ...rest,
    inscritos: _count.inscricoes,
    vagasRestantes: w.capacidade - _count.inscricoes,
  };
};

const include = { _count: { select: { inscricoes: true } } };

export const list = async () => {
  const items = await prisma.workshop.findMany({
    include,
    orderBy: { data: "asc" },
  });
  return items.map(withVagas);
};

export const getById = async (id) => {
  const w = await prisma.workshop.findUnique({ where: { id }, include });
  if (!w) throw new AppError(404, "Oficina não encontrada");
  return withVagas(w);
};

export const create = async (data, criadorId) => {
  const w = await prisma.workshop.create({
    data: { ...data, criadorId },
    include,
  });
  return withVagas(w);
};

export const update = async (id, data) => {
  const atual = await getById(id);

  // Regra de negócio: capacidade não pode ficar abaixo dos inscritos
  if (data.capacidade < atual.inscritos) {
    throw new AppError(
      409,
      `Capacidade não pode ser menor que o número de inscritos (${atual.inscritos})`
    );
  }

  const w = await prisma.workshop.update({ where: { id }, data, include });
  return withVagas(w);
};

export const remove = async (id) => {
  await getById(id);
  await prisma.workshop.delete({ where: { id } });
};
