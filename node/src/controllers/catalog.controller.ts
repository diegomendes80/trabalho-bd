import type { Request, Response } from "express";
import { catalogService } from "../services/catalog.service";
import { catalogRepository } from "../repositories/catalog.repository";

const erro = (res: Response, error: unknown) => {
  console.error(error);
  return res.status(500).json({ message: "Erro interno" });
};

const lerReview = (body: any) => {
  const nota = Number(body?.rate);
  const comentario = typeof body?.text === "string" ? body.text.trim() : "";
  if (!Number.isFinite(nota) || nota < 0 || nota > 10) return null;
  if (!comentario) return null;
  return { nota, comentario };
};

const semUsuario = (req: Request, res: Response) => {
  if (req.user?.id == null) {
    res.status(403).json({ message: "Apenas usuários comuns podem resenhar" });
    return true;
  }
  return false;
};

const traduzirErro = (res: Response, e: any) => {
  if (e?.code === "23503")
    return res.status(400).json({ message: "Filme ou usuário inexistente" });
  if (e?.code === "23505")
    return res
      .status(409)
      .json({ message: "Conflito ao gravar, tente novamente" });
  console.error(e);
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

  async createReview(req: Request, res: Response) {
    if (semUsuario(req, res)) return;
    const dados = lerReview(req.body);
    const filme = Number(req.body?.mediaId);
    if (!dados || !Number.isInteger(filme)) {
      return res
        .status(400)
        .json({ message: "Nota (0-10), texto e filme são obrigatórios" });
    }
    try {
      const r = await catalogRepository.createReview(
        req.user!.id!,
        filme,
        dados.nota,
        dados.comentario,
      );
      res.status(201).json(r);
    } catch (e) {
      traduzirErro(res, e);
    }
  },

  async updateReview(req: Request, res: Response) {
    if (semUsuario(req, res)) return;
    const id = Number(req.params.id);
    const dados = lerReview(req.body);
    if (!Number.isInteger(id) || !dados) {
      return res
        .status(400)
        .json({ message: "Nota (0-10) e texto são obrigatórios" });
    }
    try {
      const r = await catalogRepository.updateReview(
        id,
        req.user!.id!,
        dados.nota,
        dados.comentario,
      );
      if (!r)
        return res.status(404).json({ message: "Resenha não encontrada" });
      res.json(r);
    } catch (e) {
      traduzirErro(res, e);
    }
  },

  async deleteReview(req: Request, res: Response) {
    if (semUsuario(req, res)) return;
    const id = Number(req.params.id);
    if (!Number.isInteger(id))
      return res.status(400).json({ message: "Id inválido" });
    try {
      const r = await catalogRepository.deleteReview(id, req.user!.id!);
      if (!r)
        return res.status(404).json({ message: "Resenha não encontrada" });
      res.json(r);
    } catch (e) {
      traduzirErro(res, e);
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
