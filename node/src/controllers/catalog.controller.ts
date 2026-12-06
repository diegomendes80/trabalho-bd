import type { Request, Response } from "express";
import { catalogService } from "../services/catalog.service";

const erro = (res: Response, error: unknown) => {
  console.error(error);
  return res.status(500).json({ message: "Erro interno" });
};

export const catalogController = {
  async trending(_req: Request, res: Response) {
    try {
      res.json(await catalogService.trending());
    } catch (e) {
      erro(res, e);
    }
  },

  async search(req: Request, res: Response) {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (!q) return res.json([]);
    try {
      res.json(await catalogService.search(q));
    } catch (e) {
      erro(res, e);
    }
  },

  async byIds(req: Request, res: Response) {
    const raw = typeof req.query.ids === "string" ? req.query.ids : "";
    const ids = raw
      .split(",")
      .map(Number)
      .filter((n) => Number.isInteger(n));
    try {
      res.json(await catalogService.byIds(ids));
    } catch (e) {
      erro(res, e);
    }
  },

  async myReviews(req: Request, res: Response) {
    // admin não existe em usuario: perfil vazio
    if (req.user?.id == null) return res.json([]);
    try {
      res.json(await catalogService.reviewsByUser(req.user.id));
    } catch (e) {
      erro(res, e);
    }
  },

  async movieReviews(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id))
      return res.status(400).json({ message: "Id inválido" });
    try {
      res.json(await catalogService.reviewsByMovie(id));
    } catch (e) {
      erro(res, e);
    }
  },

  async recommended(req: Request, res: Response) {
    const raw = typeof req.query.genres === "string" ? req.query.genres : "";
    const generos = raw
      .split(",")
      .map((g) => g.trim())
      .filter(Boolean);
    try {
      res.json(await catalogService.recommended(generos));
    } catch (e) {
      erro(res, e);
    }
  },

  async reviews(_req: Request, res: Response) {
    try {
      res.json(await catalogService.reviews());
    } catch (e) {
      erro(res, e);
    }
  },
};
