import "dotenv/config";
import app from "./app.js";

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  console.error("Defina DATABASE_URL e JWT_SECRET no arquivo .env");
  process.exit(1);
}

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API rodando na porta ${port}`));
