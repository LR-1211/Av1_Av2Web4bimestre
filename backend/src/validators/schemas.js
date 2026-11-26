import { z } from "zod";

export const registerSchema = z.object({
  nome: z.string().trim().min(2, "Nome deve ter ao menos 2 caracteres"),
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  senha: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  senha: z.string().min(1, "Senha obrigatória"),
});

export const workshopSchema = z.object({
  titulo: z.string().trim().min(3, "Título deve ter ao menos 3 caracteres"),
  descricao: z.string().trim().optional(),
  data: z.coerce.date({ invalid_type_error: "Data inválida" }),
  local: z.string().trim().min(2, "Local obrigatório"),
  capacidade: z.coerce
    .number({ invalid_type_error: "Capacidade deve ser numérica" })
    .int("Capacidade deve ser inteira")
    .min(1, "Capacidade mínima é 1"),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive("ID inválido"),
});
