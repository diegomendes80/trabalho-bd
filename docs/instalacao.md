# Instalação

[← Voltar ao índice](../README.md)

## Pré-requisitos

- Node.js 20 ou superior
- PostgreSQL (com pgAdmin ou `psql`)
- Uma chave de API do TMDB (gratuita), usada só para pôsteres e banners

## 1. Banco de dados

1. Crie o banco `cinematica`.
2. Execute o script da **etapa 5** (criação e povoamento das 10 tabelas) conectado a esse banco.
3. Execute o script de permissões da **etapa 6**, que cria os roles `admin_filmes` e `leitor_filmes`.
   - O script referencia a procedure `sp_registrar_avaliacao`, que não existe no banco. Comente as
     duas últimas linhas (`REVOKE EXECUTE ...` e `GRANT EXECUTE ...`), ou o script inteiro faz rollback.
4. Crie a view da etapa 6 (usada na aba Consultas do painel admin):

```sql
CREATE OR REPLACE VIEW vw_resumo_filmes_destaque AS
SELECT f.codigo_filme, f.titulo, p.nome AS produtora,
       COUNT(DISTINCT av.codigo_avaliacao) AS total_avaliacoes,
       ROUND(AVG(av.nota), 2) AS media_nota,
       COUNT(DISTINCT at.codigo_artista) AS qtd_atores
FROM filme f
INNER JOIN produtora p ON p.codigo_produtora = f.codigo_produtora
LEFT JOIN avaliacao av ON av.codigo_filme = f.codigo_filme
LEFT JOIN atua at ON at.codigo_filme = f.codigo_filme
WHERE f.codigo_filme IN (SELECT codigo_filme FROM avaliacao)
GROUP BY f.codigo_filme, f.titulo, p.nome
HAVING AVG(av.nota) >= ANY (SELECT AVG(nota) FROM avaliacao GROUP BY codigo_filme);

GRANT ALL ON vw_resumo_filmes_destaque TO admin_filmes;
GRANT SELECT ON vw_resumo_filmes_destaque TO leitor_filmes;
```

## 2. Back-end

```bash
cd node
npm install
```

Crie `node/.env`:

```
PORT=3333
JWT_SECRET=<texto longo e aleatório>
FRONT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=5432
DB_NAME=cinematica

DB_ADMIN_USER=admin_filmes
DB_ADMIN_PASSWORD=SenhaAdmin@123
DB_READER_USER=leitor_filmes
DB_READER_PASSWORD=SenhaLeitor@123

ADMIN_EMAIL=admin@cinematica.com
```

Para gerar um `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Rode:

```bash
npm run dev
```

Saída esperada:

```
API rodando em http://localhost:3333
Conectado com sucesso como leitor_filmes
Conectado com sucesso como admin_filmes
```

## 3. Front-end

```bash
cd views/trabalho-bd
npm install
```

Crie `views/trabalho-bd/.env`:

```
VITE_API_URL=http://localhost:3333
VITE_TMDB_API_KEY=<sua chave do TMDB>
```

Rode:

```bash
npm run dev
```

Abra `http://localhost:5173`.

> O Vite só lê o `.env` ao iniciar. Depois de alterá-lo, reinicie o `npm run dev`.

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| `JWT_SECRET não definido` | `.env` fora da pasta `node/` ou sem a linha |
| `password authentication failed` | Senha do `.env` diferente da usada no `CREATE ROLE` |
| `database "cinematica" does not exist` | `DB_NAME` diferente do nome real do banco |
| Login funciona no Postman, falha no navegador | `FRONT_URL` ausente ou com porta diferente (CORS) |
| Imagens dos filmes não aparecem | `VITE_TMDB_API_KEY` ausente ou inválida |
| Consulta "View" no admin dá erro | A view não foi criada (passo 4 do banco) |

Próximo: [Como usar](uso.md).