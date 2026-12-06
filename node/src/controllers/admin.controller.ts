import type { Request, Response } from "express";
import { TABLES } from "../config/tables";
import { adminRepository, AdminError } from "../repositories/admin.repository";
import { QUERIES } from "../config/query";
import { query } from "../db";

// Códigos de erro do PostgreSQL → mensagem legível
const traduzir = (error: any) => {
  switch (error?.code) {
    case "23505":
      return {
        status: 409,
        message: "Já existe um registro com essa chave ou valor único.",
      };
    case "23503":
      return {
        status: 409,
        message:
          "Operação bloqueada por chave estrangeira: há registros relacionados (ou o código referenciado não existe).",
      };
    case "23502":
      return { status: 400, message: "Há campo obrigatório vazio." };
    case "23514":
      return {
        status: 400,
        message: "Valor viola uma regra (CHECK) da tabela.",
      };
    case "22P02":
      return {
        status: 400,
        message: "Valor com formato inválido para o tipo da coluna.",
      };
    case "22001":
      return { status: 400, message: "Texto longo demais para a coluna." };
    default:
      return null;
  }
};

const responder = async (res: Response, fn: () => Promise<unknown>) => {
  try {
    res.json(await fn());
  } catch (error: any) {
    if (error instanceof AdminError)
      return res.status(error.status).json({ message: error.message });
    const t = traduzir(error);
    if (t) return res.status(t.status).json({ message: t.message });
    console.error(error);
    res.status(500).json({ message: "Erro interno" });
  }
};

export const adminController = {
  tables: (_req: Request, res: Response) => res.json(TABLES),

  list: (req: Request, res: Response) =>
    responder(res, () =>
      adminRepository.list(
        String(req.params.tabela),
        typeof req.query.busca === "string"
          ? req.query.busca.trim()
          : undefined,
      ),
    ),

  queries: (_req: Request, res: Response) =>
    res.json(
      QUERIES.map(({ id, title, description }) => ({ id, title, description })),
    ),

  runQuery: (req: Request, res: Response) =>
    responder(res, async () => {
      const def = QUERIES.find((q) => q.id === String(req.params.id));
      if (!def) throw new AdminError("Consulta inexistente", 404);
      return query("admin", def.sql);
    }),

  insert: (req: Request, res: Response) =>
    responder(res, () =>
      adminRepository.insert(String(req.params.tabela), req.body ?? {}),
    ),

  update: (req: Request, res: Response) =>
    responder(res, () =>
      adminRepository.update(String(req.params.tabela), req.body ?? {}),
    ),

  remove: (req: Request, res: Response) =>
    responder(res, () =>
      adminRepository.remove(String(req.params.tabela), req.body ?? {}),
    ),

  resumo: (_req: Request, res: Response) =>
    responder(res, () => adminRepository.resumoFilmes()),
};
