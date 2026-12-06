import { query } from "../db";
import { TABLES } from "../config/tables";
import type { TableDef } from "../config/tables";

export class AdminError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export const getTable = (nome: string): TableDef => {
  const def = Object.prototype.hasOwnProperty.call(TABLES, nome) ? TABLES[nome] : undefined;
  if (!def) throw new AdminError("Tabela inexistente", 404);
  return def;
};

// Mantém só colunas conhecidas da tabela (nome vem do mapa, nunca do cliente)
const pick = (def: TableDef, data: Record<string, unknown>, cols: string[]) => {
  const names = cols.filter((c) => data[c] !== undefined);
  const values = names.map((c) => (data[c] === "" ? null : data[c]));
  return { names, values };
};

export const adminRepository = {
  list(tabela: string, busca?: string) {
    const def = getTable(tabela);
    const textCols = def.columns.filter((c) => c.type === "text").map((c) => c.name);

    if (busca && textCols.length) {
      const where = textCols.map((c) => `${c}::text ILIKE $1`).join(" OR ");
      return query("admin", `SELECT * FROM ${tabela} WHERE ${where} ORDER BY ${def.orderBy}`, [`%${busca}%`]);
    }
    return query("admin", `SELECT * FROM ${tabela} ORDER BY ${def.orderBy}`);
  },

  async insert(tabela: string, data: Record<string, unknown>) {
    const def = getTable(tabela);
    const { names, values } = pick(def, data, def.columns.map((c) => c.name));
    if (!names.length) throw new AdminError("Nenhum campo informado");

    const marks = names.map((_, i) => `$${i + 1}`).join(", ");
    const rows = await query(
      "admin",
      `INSERT INTO ${tabela} (${names.join(", ")}) VALUES (${marks}) RETURNING *`,
      values,
    );
    return rows[0];
  },

  async update(tabela: string, data: Record<string, unknown>) {
    const def = getTable(tabela);
    const keyVals = def.pk.map((k) => data[k]);
    if (keyVals.some((v) => v === undefined || v === null || v === "")) {
      throw new AdminError("Informe a chave primária do registro");
    }

    const editable = def.columns.map((c) => c.name).filter((c) => !def.pk.includes(c));
    const { names, values } = pick(def, data, editable);
    if (!names.length) throw new AdminError("Nenhum campo para atualizar");

    const sets = names.map((n, i) => `${n} = $${i + 1}`).join(", ");
    const where = def.pk.map((k, i) => `${k} = $${names.length + i + 1}`).join(" AND ");
    const rows = await query(
      "admin",
      `UPDATE ${tabela} SET ${sets} WHERE ${where} RETURNING *`,
      [...values, ...keyVals],
    );
    if (!rows.length) throw new AdminError("Registro não encontrado", 404);
    return rows[0];
  },

  async remove(tabela: string, data: Record<string, unknown>) {
    const def = getTable(tabela);
    const keyVals = def.pk.map((k) => data[k]);
    if (keyVals.some((v) => v === undefined || v === null || v === "")) {
      throw new AdminError("Informe a chave primária do registro");
    }
    const where = def.pk.map((k, i) => `${k} = $${i + 1}`).join(" AND ");
    const rows = await query("admin", `DELETE FROM ${tabela} WHERE ${where} RETURNING *`, keyVals);
    if (!rows.length) throw new AdminError("Registro não encontrado", 404);
    return rows[0];
  },

  resumoFilmes() {
    return query("admin", "SELECT * FROM vw_resumo_filmes_destaque ORDER BY media_nota DESC");
  },
};