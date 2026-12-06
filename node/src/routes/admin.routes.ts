import { Router } from "express";
import { adminController } from "../controllers/admin.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireAdmin);

adminRoutes.get("/tables", adminController.tables);
adminRoutes.get("/views/resumo", adminController.resumo);

adminRoutes.get("/:tabela", adminController.list);
adminRoutes.post("/:tabela", adminController.insert);
adminRoutes.put("/:tabela", adminController.update);
adminRoutes.delete("/:tabela", adminController.remove);