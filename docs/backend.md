# Back-end

[← Voltar ao índice](../README.md) · Anterior: [Arquitetura](arquitetura.md) · Próximo: [API](api.md)

Código em `node/src`. Node + Express 5 + TypeScript, executado com `tsx watch`.

```
node/src/
├── server.ts
├── app.ts
├── db.ts
├── config/
│   ├── env.ts
│   ├── tables.ts
│   └── queries.ts
├── routes/
│   ├── auth.routes.ts
│   ├── catalog.routes.ts
│   └── admin.routes.ts
├── middlewares/
│   └── auth.middleware.ts
├── controllers/
│   ├── auth.controller.ts
│   ├── catalog.controller.ts
│   └── admin.controller.ts
├── services/
│   ├── auth.service.ts
│   └── catalog.service.ts
└── repositories/
    ├── user.repository.ts
    ├── catalog.repository.ts
    └── admin.repository.ts
```

## Raiz

**`server.ts`**: ponto de entrada. Sobe o Express na porta configurada e chama `testarConexao()`
para confirmar que os dois perfis do banco estão acessíveis.

**`app.ts`**: monta a aplicação. Configura o CORS (só aceita a origem `FRONT_URL`), ativa `express.json()`
e registra os grupos de rotas: `/auth`, `/admin` e as rotas do catálogo na raiz.

**`db.ts`**: o arquivo único de acesso ao banco.
- Dois pools: `reader` (`leitor_filmes`, só SELECT) e `admin` (`admin_filmes`, controle total).
- `query(perfil, sql, params)`: executa o SQL no pool escolhido. Os valores vão em `params` e o SQL usa `$1, $2`.
- `validarSenha(perfil, senha)`: tenta abrir uma conexão com o role e a senha informados. O código `28P01`
  (senha inválida) devolve `false`; qualquer outro erro sobe como exceção (vira 500, não "senha errada").
- `testarConexao()`: executa `SELECT current_user` em cada pool.

## `config/`

**`env.ts`**: lê o `.env` e exporta o objeto `env`. Se faltar `JWT_SECRET`, o servidor nem inicia.

**`tables.ts`**: o mapa das 10 tabelas usado pelo painel admin. Para cada uma: rótulo, chave primária
(lista, por causa das chaves compostas), ordenação e colunas (nome, rótulo, tipo, obrigatória, textarea).
O front monta formulários a partir dele e o back valida nomes de tabela e coluna contra ele.

**`queries.ts`**: as 7 consultas da etapa 6 e a view, como lista fixa de `{ id, title, description, sql }`.
O front só envia o id da consulta.

## `routes/`

**`auth.routes.ts`**: `POST /auth/login` (com limite de 10 tentativas por minuto) e `GET /auth/me` (exige token).

**`catalog.routes.ts`**: aplica `requireAuth` a tudo. Leitura de filmes e resenhas, e `POST/PUT/DELETE /reviews`.
Rotas fixas (`/movies/trending`...) ficam antes de `/movies/:id/reviews`, senão o `:id` capturaria o caminho errado.

**`admin.routes.ts`**: aplica `requireAuth` e `requireAdmin`. CRUD genérico e consultas.

## `middlewares/auth.middleware.ts`

- `requireAuth`: lê `Authorization: Bearer <token>`, valida assinatura e validade e preenche `req.user`
  (`id`, `name`, `email`, `role`). Falha: **401**.
- `requireAdmin`: exige `role === "admin"`. Falha: **403**.

## `controllers/`

**`auth.controller.ts`**: valida o formato do corpo do login (400), chama o service e traduz credencial
inválida em 401 e qualquer outro erro em 500.

**`catalog.controller.ts`**: converte query strings (`?q=`, `?genres=A,B`, `?ids=1,4`) em parâmetros e trata as escritas de resenha.
Helpers: `lerReview` (nota de 0 a 10 e texto não vazio), `semUsuario` (bloqueia o admin com 403) e `traduzirErro`
(converte `23503` e `23505` em mensagens legíveis). O `codigo_usuario` vem sempre de `req.user`.

**`admin.controller.ts`**: expõe o mapa de tabelas, o CRUD e as consultas. A função `responder` centraliza o tratamento
de erros e a função `traduzir` converte códigos do PostgreSQL em mensagens:

| Código | Mensagem |
|---|---|
| `23505` | Registro duplicado |
| `23503` | Bloqueio por chave estrangeira |
| `23502` | Campo obrigatório vazio |
| `23514` | Violação de regra (`CHECK`) |
| `22P02` | Formato inválido para o tipo da coluna |
| `22001` | Texto longo demais |

## `services/`

**`auth.service.ts`**: o coração do login. E-mail do admin: testa a senha no role `admin_filmes`.
Outro e-mail: `userRepository.findByEmail` confirma que existe em `usuario` e a senha é testada no role `leitor_filmes`.
E-mail inexistente e senha errada geram o **mesmo erro**, para ninguém descobrir quais e-mails têm conta.
Gera o JWT (1 hora) e valida tokens em `verificarToken`.

**`catalog.service.ts`**: converte linhas do banco para o formato do front (`toMedia`, `toReview`) e traduz gêneros
entre o banco (sem acento: `Acao`) e o front (`Ação`). Pôster e banner saem vazios: o front os busca no TMDB.

## `repositories/`

**`user.repository.ts`**: `findByEmail` consulta `usuario` pelo e-mail (pool `reader`).

**`catalog.repository.ts`**: a consulta base de filme traz uma linha por filme, com subconsultas para
diretores (`STRING_AGG`), gêneros (`ARRAY_AGG`) e média de nota (`ROUND(AVG(nota), 1)`).
Subconsultas evitam que vários `JOIN` multipliquem linhas e distorçam a média.
Os endpoints só variam o `WHERE` e o `ORDER BY`. As escritas usam o pool `admin`, mas com
`WHERE codigo_avaliacao = $1 AND codigo_usuario = $2`, então só mexem em resenhas do próprio usuário.
Como `codigo_avaliacao` não tem sequência na etapa 5, o novo código é `MAX + 1`.

**`admin.repository.ts`**: CRUD genérico das 10 tabelas, com três garantias:
1. O nome da tabela só passa se existir no mapa `TABLES` (senão 404).
2. Os nomes de colunas vêm do mapa; campos extras enviados são ignorados.
3. Os valores vão sempre como parâmetros (`$n`).

O `UPDATE` altera só os campos enviados e não muda a chave primária. O `DELETE` identifica o registro por todas as
colunas da chave (por isso a chave vai no corpo da requisição).

Próximo: [API](api.md) · Relacionado: [Banco de dados](banco-de-dados.md), [Segurança](seguranca.md).