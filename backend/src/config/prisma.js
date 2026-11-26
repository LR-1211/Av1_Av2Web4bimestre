import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import pkg from "@prisma/client";

const { PrismaClient } = pkg;

// DATABASE_URL no formato mysql://usuario:senha@host:3306/banco
const url = new URL(process.env.DATABASE_URL);

const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: url.port ? Number(url.port) : 3306,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace("/", ""),
  connectionLimit: 5,
  // Bancos em nuvem normalmente exigem TLS: defina DB_SSL=true
  ssl: process.env.DB_SSL === "true" ? true : undefined,
});

export const prisma = new PrismaClient({ adapter });
