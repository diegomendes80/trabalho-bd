import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authController } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth.middleware";

export const authRoutes = Router();

// 10 tentativas de login por minuto por IP
const loginLimiter = rateLimit({
  windowMs: 60_000,
  limit: 10,
  message: { message: "Muitas tentativas. Tente novamente em instantes." },
});

authRoutes.post("/login", loginLimiter, authController.login);
authRoutes.get("/me", requireAuth, authController.me);