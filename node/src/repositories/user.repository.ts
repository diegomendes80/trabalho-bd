import { query } from "../db";

export interface UserRecord {
  codigo_usuario: number;
  nome: string;
  email: string;
  usuario: string;
  data_nascimento: Date | null;
}

export const userRepository = {
  async findByEmail(email: string): Promise<UserRecord | undefined> {
    const rows = await query<UserRecord>(
      "reader",
      "SELECT codigo_usuario, nome, email, usuario, data_nascimento FROM usuario WHERE LOWER(email) = LOWER($1)",
      [email],
    );
    return rows[0];
  },
};