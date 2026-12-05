import type { Request, Response } from "express";
import { authService, InvalidCredentialsError } from "../services/auth.service";

export const authController = {
  async login(req: Request, res: Response) {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Email e senha são obrigatórios" });
    }

    try {
      const result = await authService.login(email, password);
      return res.json(result);
    } catch (error) {
      if (error instanceof InvalidCredentialsError) {
        return res.status(401).json({ message: error.message });
      }
      console.error(error);
      return res.status(500).json({ message: "Erro interno" });
    }
  },

  me(req: Request, res: Response) {
    return res.json({ user: req.user });
  },
};