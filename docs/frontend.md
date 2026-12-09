# Front-end

[← Voltar ao índice](../README.md) · Anterior: [Segurança](seguranca.md)

Código em `views/trabalho-bd/src`. React + TypeScript + Vite, MUI e SCSS.

```
src/
├── main.tsx            # BrowserRouter + AuthProvider
├── App.tsx             # rotas
├── pages/              # login, root (home), profile, media, admin
├── components/         # header, home, modais, cards, seções
├── context/            # authContext.tsx
├── services/           # auth.ts, movies.ts, admin.ts
├── types/              # media, review, user
└── themes e styles/    # variáveis CSS e estilos globais
```

## Rotas

| Rota | Acesso | Página |
|---|---|---|
| `/login` | público | Login |
| `/` | logado | Home (catálogo, busca, resenhas) |
| `/profile` | logado | Perfil e resenhas do usuário |
| `/media/:name` | logado | Página do filme |
| `/admin` | somente admin | Painel administrativo |

## Autenticação

- `services/auth.ts`: `login` e `getMe`, e guarda o token em `localStorage`.
- `context/authContext.tsx`: `AuthProvider` e `useAuth()` (`user`, `loading`, `login`, `logout`).
  Ao abrir o app, restaura a sessão pelo token. O `loading` evita redirecionar para o login antes de a sessão voltar.
- `components/ProtectedRoute`: redireciona sem usuário para `/login` e, com `adminOnly`, role comum para `/`.

## Dados

**`services/movies.ts`** mantém os nomes `getPopularMovies`, `getMovie` e `getRatedMediaByGenre`,
mas por dentro chama a nossa API com o token (`apiGet`/`apiSend`).
- `withImages` e `getImages`: o TMDB entra **só** para pôster e banner, buscados por título original e ano, com cache.
- `buildReviews`: junta as resenhas aos filmes (`/movies/by-ids`) e converte a nota de 0–10 para 0–5.
- `createReview`, `updateReview`, `deleteReview`: convertem a nota de 0–5 para 0–10.

**`services/admin.ts`**: cliente do painel (tabelas, CRUD e consultas).

## Telas principais

- **Home (`pages/root`):** carrossel (`Home`), `MainContent` (em alta e recomendados), `DashboardSection` (resenhas recentes) e os modais de busca e de resenha.
- **Modais:** `ModalSearch` e `ModalLogSearch` buscam filmes. `ModalReview` cria ou edita resenha, com validação,
  estado de envio e mensagem de erro. Ao salvar, um contador `refreshKey` faz as listas recarregarem.
- **Perfil:** `Profile` lista as resenhas do usuário, com edição (reabre o `ModalReview`) e exclusão (com confirmação).
- **Admin:** `Admin` monta a barra lateral, os formulários e a tabela de resultados a partir de `GET /admin/tables`.
  `AdminQueries` executa as consultas fixas da etapa 6.

Para o fluxo completo de uma requisição, veja [Arquitetura](arquitetura.md).