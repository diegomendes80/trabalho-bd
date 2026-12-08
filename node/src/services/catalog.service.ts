import { catalogRepository } from "../repositories/catalog.repository";
import type { MovieRow } from "../repositories/catalog.repository";

// banco (sem acento) → front (com acento)
const GENERO_PARA_FRONT: Record<string, string> = {
  Acao: "Ação",
  Animacao: "Animação",
  Comedia: "Comédia",
  "Ficcao Cientifica": "Ficção Científica",
};

const paraFront = (g: string) => GENERO_PARA_FRONT[g] ?? g;

const paraBanco = (g: string) =>
  Object.entries(GENERO_PARA_FRONT).find(([, v]) => v === g)?.[0] ?? g;

// Formato esperado pelo front (type Media, filmes)
const toMedia = (m: MovieRow) => ({
  id: m.codigo_filme,
  name: m.titulo,
  originalName: m.titulo_original ?? m.titulo,
  type: "movies" as const,
  sinopse: m.sinopse?.trim() || "Sinopse não disponível",
  genders: (m.generos ?? []).map(paraFront),
  director: m.diretor ?? "Diretor não disponível",
  releaseYear: m.ano_lancamento ?? 0,
  minuteDuration: m.duracao ?? 0,
  rating: m.media_nota ? Number(m.media_nota) : null,
  producer: {
    name: m.produtora ?? "Não informado",
    country: m.pais_origem ?? "Não informado",
  },
  // poster/banner são preenchidos no front, via TMDB
  srcBanner: "",
  srcBannerMobile: "",
  saved: false, //funcionalidade descontinuada
});

const toReview = (r: any) => ({
  id: r.codigo_avaliacao,
  text: r.comentario ?? "",
  username: r.usuario,
  date: new Date(r.data).toISOString().slice(0, 10),
  rate: Number(r.nota),
  mediaId: r.codigo_filme,
});

export const catalogService = {
  async trending() {
    return (await catalogRepository.trending(5)).map(toMedia);
  },

  async search(texto: string) {
    return (await catalogRepository.search(texto)).map(toMedia);
  },

  async recommended(generos: string[]) {
    if (generos.length === 0) return [];
    return (await catalogRepository.byGenres(generos.map(paraBanco))).map(
      toMedia,
    );
  },

  async byIds(ids: number[]) {
    if (ids.length === 0) return [];
    return (await catalogRepository.byIds(ids)).map(toMedia);
  },

  async reviewsByUser(id: number) {
    return (await catalogRepository.reviewsByUser(id)).map(toReview);
  },

  async reviewsByMovie(id: number) {
    return (await catalogRepository.reviewsByMovie(id)).map(toReview);
  },

  async reviews() {
    const rows = await catalogRepository.reviews();
    return rows.map((r: any) => ({
      id: r.codigo_avaliacao,
      text: r.comentario ?? "",
      username: r.usuario,
      date: new Date(r.data).toISOString().slice(0, 10),
      rate: Number(r.nota),
      mediaId: r.codigo_filme,
    }));
  },
};
