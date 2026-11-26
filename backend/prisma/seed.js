import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma.js";

const email = process.env.ADMIN_EMAIL;
const senha = process.env.ADMIN_PASSWORD;

if (!email || !senha) {
  console.error("Defina ADMIN_EMAIL e ADMIN_PASSWORD no .env");
  process.exit(1);
}

const senhaHash = await bcrypt.hash(senha, 10);

await prisma.user.upsert({
  where: { email },
  update: {},
  create: { nome: "Administrador", email, senhaHash, perfil: "ADMIN" },
});

console.log(`Admin pronto: ${email}`);
await prisma.$disconnect();
