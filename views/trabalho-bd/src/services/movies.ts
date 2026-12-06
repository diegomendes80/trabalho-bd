import type { Media } from "../types/media";
import type { Review } from "../types/review";

const API_URL = import.meta.env.VITE_API_URL;
const TMDB_URL = "https://api.themoviedb.org/3";
const IMG_URL = "https://image.tmdb.org/t/p";
const TMDB_KEY = import.meta.env.VITE_TMDB_API_KEY;

export const MOVIE_GENRES: Record<string, number> = {
  Ação: 28,
  Aventura: 12,
  Animação: 16,
  Comédia: 35,
  Crime: 80,
  Documentário: 99,
  Drama: 18,
  Família: 10751,
  Fantasia: 14,
  História: 36,
  Terror: 27,
  Música: 10402,
  Mistério: 9648,
  Romance: 10749,
  "Ficção Científica": 878,
  "Cinema TV": 10770,
  Suspense: 53,
  Guerra: 10752,
  Faroeste: 37,
};

export const TV_GENRES: Record<string, number> = {
  "Ação e Aventura": 10759,
  Animação: 16,
  Comédia: 35,
  Crime: 80,
  Documentário: 99,
  Drama: 18,
  Família: 10751,
  Infantil: 10762,
  Mistério: 9648,
  Reality: 10764,
  "Ficção Científica e Fantasia": 10765,
  Novela: 10766,
  "Talk Show": 10767,
  "Guerra e Política": 10768,
  Faroeste: 37,
};

// ---------- API própria (PostgreSQL) ----------

const apiSend = async (method: string, path: string, body?: unknown) => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message ?? `Erro ${response.status}`);
  return data;
};

const apiGet = (path: string): Promise<any> => apiSend("GET", path);

// ---------- TMDB: somente poster e banner ----------

const imageCache = new Map<string, { banner: string; poster: string }>();

const getImages = async (title: string, year: number) => {
  const key = `${title}|${year}`;
  const cached = imageCache.get(key);
  if (cached) return cached;

  let result = { banner: "", poster: "" };
  try {
    const res = await fetch(
      `${TMDB_URL}/search/movie?api_key=${TMDB_KEY}&language=pt-BR&query=${encodeURIComponent(title)}&year=${year}`,
    );
    const data = await res.json();
    const hit = data.results?.[0];
    if (hit) {
      result = {
        banner: hit.backdrop_path ? `${IMG_URL}/w1280${hit.backdrop_path}` : "",
        poster: hit.poster_path ? `${IMG_URL}/w500${hit.poster_path}` : "",
      };
    }
  } catch (error) {
    console.log(error);
  }

  imageCache.set(key, result);
  return result;
};

// Completa cada filme do banco com as imagens do TMDB
const withImages = (movies: any[]): Promise<Media[]> =>
  Promise.all(
    movies.map(async (m) => {
      const img = await getImages(m.originalName ?? m.name, m.releaseYear);
      return {
        ...m,
        srcBanner: img.banner || img.poster,
        srcBannerMobile: img.poster || img.banner,
      } as Media;
    }),
  );

// ---------- Funções públicas (mesmos nomes de antes) ----------

export const getMovieDetails = async (id: string) => {
  try {
    const results = await apiGet(`/movies/by-ids?ids=${id}`);
    return results[0];
  } catch (error) {
    console.log(error);
  }
};

export const getPopularMovies = async (): Promise<Media[]> => {
  try {
    return await withImages(await apiGet("/movies/trending"));
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const getMovie = async (name: string): Promise<Media[]> => {
  try {
    return await withImages(
      await apiGet(`/movies/search?q=${encodeURIComponent(name)}`),
    );
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const getRatedMediaByGenre = async (
  genres: string[],
): Promise<Media[]> => {
  if (genres.length === 0) return [];
  try {
    const g = encodeURIComponent(genres.join(","));
    return await withImages(await apiGet(`/movies/recommended?genres=${g}`));
  } catch (error) {
    console.log(error);
    return [];
  }
};

// ---------- Resenhas ----------

const buildReviews = async (rows: any[]): Promise<Review[]> => {
  const ids = [...new Set(rows.map((r: any) => r.mediaId))];
  if (ids.length === 0) return [];

  const movies = await withImages(
    await apiGet(`/movies/by-ids?ids=${ids.join(",")}`),
  );
  const byId = new Map(movies.map((m: any) => [m.id, m]));

  return rows
    .filter((r: any) => byId.has(r.mediaId))
    .map((r: any) => ({
      id: r.id,
      text: r.text,
      username: r.username,
      date: r.date,
      rate: r.rate / 2, // banco 0-10 -> estrelas 0-5
      media: byId.get(r.mediaId),
    })) as Review[];
};

export const getReviews = async (): Promise<Review[]> => {
  try {
    return await buildReviews(await apiGet("/reviews"));
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const getMyReviews = async (): Promise<Review[]> => {
  try {
    return await buildReviews(await apiGet("/users/me/reviews"));
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const getMovieReviews = async (id: number): Promise<Review[]> => {
  try {
    return await buildReviews(await apiGet(`/movies/${id}/reviews`));
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const createReview = (mediaId: number, rate: number, text: string) =>
  apiSend("POST", "/reviews", { mediaId, rate: rate * 2, text });

export const updateReview = (id: number, rate: number, text: string) =>
  apiSend("PUT", `/reviews/${id}`, { rate: rate * 2, text });

export const deleteReview = (id: number) =>
  apiSend("DELETE", `/reviews/${id}`);