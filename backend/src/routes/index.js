import { Router } from "express";
import * as auth from "../controllers/auth.controller.js";
import * as workshops from "../controllers/workshop.controller.js";
import * as enrollments from "../controllers/enrollment.controller.js";
import { authenticate, authorize } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import {
  registerSchema,
  loginSchema,
  workshopSchema,
  idParamSchema,
} from "../validators/schemas.js";

const router = Router();
const id = validate(idParamSchema, "params");

// Autenticação (públicas, exceto /auth/me)
router.post("/auth/register", validate(registerSchema), auth.register);
router.post("/auth/login", validate(loginSchema), auth.login);
router.get("/auth/me", authenticate, auth.me);

// Oficinas: leitura para qualquer usuário logado; escrita só ADMIN
router.get("/workshops", authenticate, workshops.list);
router.get("/workshops/:id", authenticate, id, workshops.getById);
router.post(
  "/workshops",
  authenticate,
  authorize("ADMIN"),
  validate(workshopSchema),
  workshops.create
);
router.put(
  "/workshops/:id",
  authenticate,
  authorize("ADMIN"),
  id,
  validate(workshopSchema),
  workshops.update
);
router.delete(
  "/workshops/:id",
  authenticate,
  authorize("ADMIN"),
  id,
  workshops.remove
);

// Inscrições
router.get("/enrollments/me", authenticate, enrollments.listMine);
router.post(
  "/workshops/:id/enrollments",
  authenticate,
  id,
  enrollments.enroll
);
router.delete(
  "/workshops/:id/enrollments",
  authenticate,
  id,
  enrollments.cancel
);
router.get(
  "/workshops/:id/enrollments",
  authenticate,
  authorize("ADMIN"),
  id,
  enrollments.listByWorkshop
);

export default router;
