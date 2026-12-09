# Arquitetura

[← Voltar ao índice](../README.md) · Próximo: [Back-end](backend.md)

## Visão geral

```
Navegador (React, :5173)
      │  fetch + Authorization: Bearer <JWT>
      ▼
API Express (:3333)
      │  rota → middleware → controller → (service) → repository
      ▼
db.ts  (pools do pg: reader / admin)
      │  SQL parametrizado ($1, $2)
      ▼
PostgreSQL (banco "cinematica")
```

O navegador **nunca** fala com o banco. Um navegador não abre conexão com o PostgreSQL e,
se abrisse, a senha ficaria exposta. Toda credencial do banco fica no `.env` do back-end.

O acesso ao banco segue o fluxo visto em aula (conectar → executar SQL → processar resultados → fechar),
concentrado em um único arquivo, `node/src/db.ts`. Usamos um **pool** de conexões, que mantém conexões abertas
e as reaproveita em vez de abrir e fechar a cada consulta.

## As camadas do back-end

| Camada | Responsabilidade |
|---|---|
| `routes` | Mapa: qual URL e método vão para qual função, e quais middlewares passam antes |
| `middlewares` | Autenticação (`requireAuth`) e autorização (`requireAdmin`) |
| `controllers` | Traduzem HTTP: leem a requisição, validam a entrada e escolhem o status da resposta |
| `services` | Regra de negócio e conversão dos dados do banco para o formato do front |
| `repositories` | Único lugar com SQL |
| `db.ts` | Conexões com o PostgreSQL e a função `query` |

Cada camada só conhece a de baixo.

## Caminho de uma requisição

### Escrita (criar, editar ou apagar resenha)

```
Front → app.ts → routes → requireAuth → controller → repository → db.ts → PostgreSQL
```

Não há `service` na escrita: o controller chama o repository diretamente.

### Leitura (listar filmes e resenhas)

```
Front → app.ts → routes → requireAuth → controller → service → repository → db.ts → PostgreSQL
```

Na volta, o `service` converte as colunas do banco para o formato que o front espera
(`titulo` vira `name`, `duracao` vira `minuteDuration` etc.) antes de o controller responder.

## Exemplo completo: criar uma resenha

**Front**
1. `modalReview.tsx` → `handleSend`: valida nota e texto e chama `createReview`.
2. `services/movies.ts` → `createReview`: multiplica a nota por 2 (estrelas 0–5 viram 0–10 do banco) e chama `apiSend`.
3. `services/movies.ts` → `apiSend`: faz `POST /reviews` com o token no header.

**Back**
4. `app.ts`: confere o CORS e converte o corpo em `req.body`.
5. `routes/catalog.routes.ts`: aplica `requireAuth` e aponta `POST /reviews` para `catalogController.createReview`.
6. `middlewares/auth.middleware.ts` → `requireAuth`: valida o token e preenche `req.user`.
7. `controllers/catalog.controller.ts` → `createReview`: bloqueia o admin (403), valida nota e texto (400) e usa o usuário de `req.user.id`, nunca do corpo.
8. `repositories/catalog.repository.ts` → `createReview`: monta o `INSERT INTO avaliacao ... RETURNING`.
9. `db.ts` → `query("admin", ...)`: executa no pool `admin_filmes`.
10. PostgreSQL valida os `CHECK` e as chaves estrangeiras e grava.

**Volta**
11. O repository devolve o código gerado, o controller responde `201`, e o front fecha o modal e recarrega as listas.
Se o banco recusar (ex.: filme inexistente), o controller traduz o erro em uma mensagem legível.

## Exemplo completo: listar as resenhas do perfil

1. `profile.tsx` → `useEffect` chama `getMyReviews` (`services/movies.ts`).
2. `GET /users/me/reviews` → `requireAuth` → `catalogController.myReviews`.
3. `catalogService.reviewsByUser` → `catalogRepository.reviewsByUser` → `query("reader", ...)` (só SELECT).
4. Na volta, `toReview` (service) converte as colunas.
5. `buildReviews` (front) busca os filmes envolvidos em `GET /movies/by-ids`, completa pôster e banner no TMDB
   (`withImages`) e converte a nota de 0–10 para 0–5.
6. `ProfileStash` → `UserReviews` → um `ReviewCardUser` por resenha.

Veja a lista completa de rotas em [API](api.md).