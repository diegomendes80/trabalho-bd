import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { userRepository } from "../repositories/user.repository";


export class InvalidCredentialsError extends Error {
  constructor() {
    super("Credenciais inválidas");
  }
}

export const authService = {
  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new InvalidCredentialsError();

    const passwordOk = await bcrypt.compare(password, user.passwordHash);
    if (!passwordOk) throw new InvalidCredentialsError();

    const token = jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: "1h" });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        usercode: user.usercode,
        email: user.email,
      },
    };
  },
};

