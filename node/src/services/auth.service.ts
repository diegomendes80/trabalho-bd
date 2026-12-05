import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { validarSenha } from "../db";
import { userRepository } from "../repositories/user.repository";

export type Role = "comum" | "admin";

export interface AuthUser {
  id: number | null; // null para o admin (não existe na tabela usuario)
  name: string;
  email: string;
  role: Role;
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Credenciais inválidas");
  }
}

const gerarToken = (user: AuthUser) =>
  jwt.sign(user, env.jwtSecret, { expiresIn: "1h" });

export const authService = {
  async login(email: string, password: string) {
    const emailNorm = email.trim().toLowerCase();

    // Admin: identidade no .env, senha validada contra o role admin_filmes
    if (emailNorm === env.adminEmail) {
      const ok = await validarSenha("admin", password);
      if (!ok) throw new InvalidCredentialsError();

      const user: AuthUser = {
        id: null,
        name: "Administrador",
        email: emailNorm,
        role: "admin",
      };
      return { token: gerarToken(user), user };
    }

    // Comum: precisa existir em usuario, senha validada contra leitor_filmes
    const record = await userRepository.findByEmail(emailNorm);
    if (!record) throw new InvalidCredentialsError();

    const ok = await validarSenha("reader", password);
    if (!ok) throw new InvalidCredentialsError();

    const user: AuthUser = {
      id: record.codigo_usuario,
      name: record.nome,
      email: record.email,
      role: "comum",
    };
    return { token: gerarToken(user), user };
  },

  verificarToken(token: string): AuthUser {
    const payload = jwt.verify(token, env.jwtSecret) as AuthUser;
    return {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    };
  },
};