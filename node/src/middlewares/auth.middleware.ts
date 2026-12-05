import type { Request, Response, NextFunction } from "express";
import { authService } from "../services/auth.service";
import type { AuthUser } from "../services/auth.service";

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthUser;
  }
}

// Exige token válido
export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token ausente" });
  }

  try {
    req.user = authService.verificarToken(header.slice(7));
    next();
  } catch {
    return res.status(401).json({ message: "Token inválido ou expirado" });
  }
};

// Exige perfil admin (usar depois do requireAuth)
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Acesso restrito ao administrador" });
  }
  next();
};