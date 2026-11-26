import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN?.split(",") || true }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use(routes);

app.use(notFound);
app.use(errorHandler);

export default app;
