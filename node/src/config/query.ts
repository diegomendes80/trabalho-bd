export interface QueryDef {
  id: string;
  title: string;
  description: string;
  sql: string;
}

export const QUERIES: QueryDef[] = [
  {
    id: "q1",
    title: "Filmes com nota média acima de 8",
    description: "Média e total de avaliações por filme (HAVING AVG > 8).",
    sql: `SELECT f.codigo_filme, f.titulo, ROUND(AVG(av.nota), 2) AS media_avaliacao,
            COUNT(av.codigo_avaliacao) AS total_avaliacoes
          FROM filme f
          JOIN avaliacao av ON av.codigo_filme = f.codigo_filme
          GROUP BY f.codigo_filme, f.titulo
          HAVING AVG(av.nota) > 8
          ORDER BY media_avaliacao DESC, f.titulo`,
  },
  {
    id: "q2",
    title: "Diretores com mais de um gênero",
    description: "Diretores que dirigiram filmes de mais de um gênero.",
    sql: `SELECT a.codigo_artista, a.nome AS diretor,
            COUNT(DISTINCT fg.codigo_genero) AS qtd_generos,
            STRING_AGG(DISTINCT g.nome, ', ' ORDER BY g.nome) AS generos
          FROM artista a
          JOIN dirige d ON d.codigo_artista = a.codigo_artista
          JOIN filme_genero fg ON fg.codigo_filme = d.codigo_filme
          JOIN genero g ON g.codigo_genero = fg.codigo_genero
          GROUP BY a.codigo_artista, a.nome
          HAVING COUNT(DISTINCT fg.codigo_genero) > 1
          ORDER BY qtd_generos DESC, a.nome`,
  },
  {
    id: "q3",
    title: "Atores que trabalharam juntos",
    description: "Pares de atores no mesmo filme (auto-junção em atua).",
    sql: `SELECT f.titulo AS filme, art1.nome AS ator_1, at1.papel AS papel_1,
            art2.nome AS ator_2, at2.papel AS papel_2
          FROM atua at1
          JOIN atua at2 ON at1.codigo_filme = at2.codigo_filme
            AND at1.codigo_artista < at2.codigo_artista
          JOIN filme f ON f.codigo_filme = at1.codigo_filme
          JOIN artista art1 ON art1.codigo_artista = at1.codigo_artista
          JOIN artista art2 ON art2.codigo_artista = at2.codigo_artista
          ORDER BY f.titulo, ator_1, ator_2`,
  },
  {
    id: "q4",
    title: "Média da classificação indicativa",
    description: "Média de idade da classificação (L conta como 0).",
    sql: `SELECT ROUND(AVG(CASE WHEN classificacao_indicativa = 'L' THEN 0
                ELSE classificacao_indicativa::INT END), 2) AS media_classificacao_indicativa
          FROM filme`,
  },
  {
    id: "q5",
    title: "Países de origem das produtoras",
    description: "Quantidade de produtoras por país, do maior para o menor.",
    sql: `SELECT COALESCE(pais_origem, 'Não informado') AS pais_origem,
            COUNT(*) AS total_produtoras
          FROM produtora
          GROUP BY pais_origem
          ORDER BY total_produtoras DESC, pais_origem ASC`,
  },
  {
    id: "q6",
    title: "Filmes com pelo menos uma avaliação",
    description: "Uso de EXISTS com subconsulta.",
    sql: `SELECT f.titulo, p.nome AS produtora, COUNT(av.codigo_avaliacao) AS qtd_avaliacoes
          FROM filme f
          LEFT JOIN produtora p ON p.codigo_produtora = f.codigo_produtora
          LEFT JOIN avaliacao av ON av.codigo_filme = f.codigo_filme
          WHERE EXISTS (SELECT 1 FROM avaliacao av2 WHERE av2.codigo_filme = f.codigo_filme)
          GROUP BY f.codigo_filme, f.titulo, p.nome
          ORDER BY f.titulo`,
  },
  {
    id: "q7",
    title: "Filmes BR/EUA com média maior que a maior nota do Japão",
    description: "HAVING AVG > ALL (subconsulta com notas de filmes japoneses).",
    sql: `SELECT f.codigo_filme, f.titulo, p.nome AS produtora, p.pais_origem,
            ROUND(AVG(av.nota), 2) AS media_nota
          FROM filme f
          JOIN produtora p ON p.codigo_produtora = f.codigo_produtora
          JOIN avaliacao av ON av.codigo_filme = f.codigo_filme
          WHERE p.pais_origem IN ('Brasil', 'Estados Unidos')
          GROUP BY f.codigo_filme, f.titulo, p.nome, p.pais_origem
          HAVING AVG(av.nota) > ALL (
            SELECT av2.nota FROM avaliacao av2
            JOIN filme f2 ON f2.codigo_filme = av2.codigo_filme
            JOIN produtora p2 ON p2.codigo_produtora = f2.codigo_produtora
            WHERE p2.pais_origem = 'Japao')
          ORDER BY media_nota DESC`,
  },
  {
    id: "view",
    title: "View: resumo de filmes em destaque",
    description: "vw_resumo_filmes_destaque (título, produtora, avaliações, média, atores).",
    sql: `SELECT * FROM vw_resumo_filmes_destaque ORDER BY media_nota DESC`,
  },
];