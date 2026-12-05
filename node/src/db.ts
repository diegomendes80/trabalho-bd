import { Pool, Client } from "pg";
import type { QueryResultRow } from "pg";
import { env } from "./config/env";

export type Perfil = "reader" | "admin";

// Pool = conexões reaproveitadas (equivale ao psycopg2.connect do slide,
// mas sem abrir e fechar a cada consulta).
const criarPool = (perfil: Perfil) =>
  new Pool({
    host: env.db.host,
    port: env.db.port,
    database: env.db.database,
    user: env.db[perfil].user,
    password: env.db[perfil].password,
  });

const pools: Record<Perfil, Pool> = {
  reader: criarPool("reader"), // só SELECT (etapa 6)
  admin: criarPool("admin"), // controle total (etapa 6)
};

// Equivale a: cursor.execute(sql, params); rows = cursor.fetchall()
// Os $1, $2 mantêm os valores separados do SQL (evita SQL injection).
export const query = async <T extends QueryResultRow = any>(
  perfil: Perfil,
  sql: string,
  params: unknown[] = [],
): Promise<T[]> => {
  const result = await pools[perfil].query<T>(sql, params);
  return result.rows;
};

export const validarSenha = async (
  perfil: Perfil,
  senha: string,
): Promise<boolean> => {
  const client = new Client({
    host: env.db.host,
    port: env.db.port,
    database: env.db.database,
    user: env.db[perfil].user,
    password: senha,
  });
  try {
    await client.connect();
    return true;
  } catch (error: any) {
    // 28P01 = invalid_password. Outro código = banco fora do ar etc.
    if (error?.code === "28P01") return false;
    throw error;
  } finally {
    await client.end().catch(() => {});
  }
};

// Teste de conexão, equivalente à função conectar() do slide.
export const testarConexao = async () => {
  for (const perfil of ["reader", "admin"] as Perfil[]) {
    const [row] = await query<{ usuario: string }>(
      perfil,
      "SELECT current_user AS usuario",
    );
    console.log(`Conectado com sucesso como ${row.usuario}`);
  }
};