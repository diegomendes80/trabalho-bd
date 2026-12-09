# Segurança

[← Voltar ao índice](../README.md) · Anterior: [Banco de dados](banco-de-dados.md) · Próximo: [Front-end](frontend.md)

## Login sem tabela de senhas

O esquema da etapa 5 não tem senha nem perfil em `usuario`, e as tabelas não podiam ser alteradas.
A solução foi validar a senha **contra os roles do PostgreSQL**:

- **Administrador:** e-mail fixo (`ADMIN_EMAIL`, no `.env`) e senha testada no role `admin_filmes`.
- **Usuário comum:** o e-mail precisa existir em `usuario` e a senha é testada no role `leitor_filmes`.

Testar a senha significa tentar abrir uma conexão com o role (`validarSenha`, em `db.ts`). Se o PostgreSQL aceita, a senha está certa.

**Limitação assumida:** todos os usuários comuns compartilham a senha do role `leitor_filmes`.
Um sistema real teria senha individual (hash) por usuário.

## Token JWT

- Gerado após o login, assinado com `JWT_SECRET`, válido por 1 hora.
- Contém `id`, `name`, `email` e `role`. O conteúdo é legível, mas não pode ser alterado sem invalidar a assinatura.
- O front guarda o token em `localStorage` e o envia em toda requisição.

## Autenticação e autorização

- `requireAuth`: sem token válido, `401`.
- `requireAdmin`: sem role admin, `403`.
- `ProtectedRoute` (front) só controla a navegação. Quem protege os dados é o back.

## Proteções implementadas

| Risco | Proteção |
|---|---|
| SQL injection | Valores em parâmetros (`$1`), tabelas e colunas validadas contra o mapa, consultas do admin pré-definidas |
| Edição de resenha alheia | `codigo_usuario` vem do token e entra no `WHERE` do `UPDATE`/`DELETE` |
| Força bruta no login | Limite de 10 tentativas por minuto por IP |
| Descoberta de e-mails | Mesmo erro para e-mail inexistente e senha errada |
| Origem indevida | CORS restrito a `FRONT_URL` |
| Escrita indevida no banco | Perfil `leitor_filmes` só tem `SELECT` |
| Vazamento de credenciais | `.env` fora do Git |

## Boas práticas para o repositório

- Mantenha `.env` no `.gitignore` (back e front).
- Troque `JWT_SECRET` se ele aparecer em prints ou commits.
- A chave do TMDB, por ser `VITE_*`, fica visível no bundle do front. É aceitável para este uso.

Veja o detalhe das rotas em [API](api.md).