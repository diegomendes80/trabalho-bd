import { query } from "../db";

export interface MovieRow {
  codigo_filme: number;
  titulo: string;
  titulo_original: string | null;
  sinopse: string | null;
  duracao: number | null;
  ano_lancamento: number | null;
  produtora: string | null;
  pais_origem: string | null;
  diretor: string | null;
  generos: string[] | null;
  media_nota: string | null; // NUMERIC chega como string no pg
}

// Consulta base: um filme por linha, com tudo agregado
const BASE_SQL = `
  SELECT
    f.codigo_filme,
    f.titulo,
    f.titulo_original,
    f.sinopse,
    f.duracao,
    f.ano_lancamento,
    p.nome AS produtora,
    p.pais_origem,
    (SELECT STRING_AGG(a.nome, ', ' ORDER BY a.nome)
       FROM dirige d
       JOIN artista a ON a.codigo_artista = d.codigo_artista
      WHERE d.codigo_filme = f.codigo_filme) AS diretor,
    (SELECT ARRAY_AGG(g.nome ORDER BY g.nome)
       FROM filme_genero fg
       JOIN genero g ON g.codigo_genero = fg.codigo_genero
      WHERE fg.codigo_filme = f.codigo_filme) AS generos,
    (SELECT ROUND(AVG(av.nota), 1)
       FROM avaliacao av
      WHERE av.codigo_filme = f.codigo_filme) AS media_nota
  FROM filme f
  LEFT JOIN produtora p ON p.codigo_produtora = f.codigo_produtora
`;

export const catalogRepository = {
  trending(limit = 5) {
    return query<MovieRow>(
      "reader",
      `${BASE_SQL} ORDER BY media_nota DESC NULLS LAST, f.titulo LIMIT $1`,
      [limit],
    );
  },

  search(texto: string) {
    return query<MovieRow>(
      "reader",
      `${BASE_SQL}
       WHERE f.titulo ILIKE $1 OR f.titulo_original ILIKE $1
       ORDER BY f.titulo LIMIT 20`,
      [`%${texto}%`],
    );
  },

    async createReview(codigoUsuario: number, codigoFilme: number, nota: number, comentario: string) {
    const rows = await query<{ codigo_avaliacao: number }>(
      "admin",
      `INSERT INTO avaliacao (codigo_avaliacao, nota, comentario, data, codigo_filme, codigo_usuario)
       VALUES ((SELECT COALESCE(MAX(codigo_avaliacao), 0) + 1 FROM avaliacao),
               $1, $2, CURRENT_DATE, $3, $4)
       RETURNING codigo_avaliacao`,
      [nota, comentario, codigoFilme, codigoUsuario],
    );
    return rows[0];
  },

  async updateReview(id: number, codigoUsuario: number, nota: number, comentario: string) {
    const rows = await query(
      "admin",
      `UPDATE avaliacao SET nota = $1, comentario = $2
        WHERE codigo_avaliacao = $3 AND codigo_usuario = $4
        RETURNING codigo_avaliacao`,
      [nota, comentario, id, codigoUsuario],
    );
    return rows[0];
  },

  async deleteReview(id: number, codigoUsuario: number) {
    const rows = await query(
      "admin",
      `DELETE FROM avaliacao WHERE codigo_avaliacao = $1 AND codigo_usuario = $2
       RETURNING codigo_avaliacao`,
      [id, codigoUsuario],
    );
    return rows[0];
  },

  byGenres(generos: string[], limit = 10) {
    return query<MovieRow>(
      "reader",
      `${BASE_SQL}
       WHERE EXISTS (
         SELECT 1 FROM filme_genero fg
         JOIN genero g ON g.codigo_genero = fg.codigo_genero
         WHERE fg.codigo_filme = f.codigo_filme AND g.nome = ANY($1)
       )
       ORDER BY media_nota DESC NULLS LAST, f.titulo LIMIT $2`,
      [generos, limit],
    );
  },

  byIds(ids: number[]) {
    return query<MovieRow>(
      "reader",
      `${BASE_SQL} WHERE f.codigo_filme = ANY($1)`,
      [ids],
    );
  },

  reviewsByUser(codigoUsuario: number, limit = 50) {
    return query(
      "reader",
      `SELECT av.codigo_avaliacao, av.nota, av.comentario, av.data,
              u.nome AS usuario, u.usuario AS username,
              f.codigo_filme
         FROM avaliacao av
         JOIN usuario u ON u.codigo_usuario = av.codigo_usuario
         JOIN filme f   ON f.codigo_filme   = av.codigo_filme
        WHERE av.codigo_usuario = $1
        ORDER BY av.data DESC, av.codigo_avaliacao DESC
        LIMIT $2`,
      [codigoUsuario, limit],
    );
  },

  reviewsByMovie(codigoFilme: number, limit = 50) {
    return query(
      "reader",
      `SELECT av.codigo_avaliacao, av.nota, av.comentario, av.data,
              u.nome AS usuario, u.usuario AS username,
              f.codigo_filme
         FROM avaliacao av
         JOIN usuario u ON u.codigo_usuario = av.codigo_usuario
         JOIN filme f   ON f.codigo_filme   = av.codigo_filme
        WHERE av.codigo_filme = $1
        ORDER BY av.data DESC, av.codigo_avaliacao DESC
        LIMIT $2`,
      [codigoFilme, limit],
    );
  },

  userById(codigoUsuario: number) {
    return query(
      "reader",
      `SELECT codigo_usuario, nome, usuario, email, data_nascimento
         FROM usuario WHERE codigo_usuario = $1`,
      [codigoUsuario],
    );
  },

  reviews(limit = 20) {
    return query(
      "reader",
      `SELECT av.codigo_avaliacao, av.nota, av.comentario, av.data,
              u.nome AS usuario, u.usuario AS username,
              f.codigo_filme
         FROM avaliacao av
         JOIN usuario u ON u.codigo_usuario = av.codigo_usuario
         JOIN filme f   ON f.codigo_filme   = av.codigo_filme
        ORDER BY av.data DESC, av.codigo_avaliacao DESC
        LIMIT $1`,
      [limit],
    );
  },
};
