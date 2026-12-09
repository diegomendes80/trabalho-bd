# API

[← Voltar ao índice](../README.md) · Anterior: [Back-end](backend.md) · Próximo: [Banco de dados](banco-de-dados.md)

Base: `http://localhost:3333`. Corpo e respostas em JSON.
Rotas protegidas exigem o header `Authorization: Bearer <token>`.

Status comuns: `400` entrada inválida, `401` sem identidade válida, `403` sem permissão,
`404` não encontrado, `409` conflito, `500` erro interno.

## Autenticação

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/auth/login` | público (10 tentativas/min) | Corpo `{ email, password }`. Devolve `{ token, user }` |
| GET | `/auth/me` | autenticado | Devolve o usuário do token |

## Catálogo e resenhas (autenticado)

| Método | Rota | Descrição | Perfil do banco |
|---|---|---|---|
| GET | `/movies/trending` | 5 filmes com maior média | reader |
| GET | `/movies/search?q=texto` | Busca por título | reader |
| GET | `/movies/recommended?genres=A,B` | Filmes por gênero | reader |
| GET | `/movies/by-ids?ids=1,4` | Filmes por lista de códigos | reader |
| GET | `/movies/:id/reviews` | Resenhas de um filme | reader |
| GET | `/reviews` | Resenhas recentes | reader |
| GET | `/users/me/reviews` | Resenhas do usuário logado | reader |
| POST | `/reviews` | Cria resenha. Corpo `{ mediaId, rate, text }` (rate de 0 a 10) | admin, restrito ao usuário |
| PUT | `/reviews/:id` | Edita a própria resenha. Corpo `{ rate, text }` | admin, restrito ao usuário |
| DELETE | `/reviews/:id` | Apaga a própria resenha | admin, restrito ao usuário |

Regras das escritas: o usuário vem do token, o admin recebe `403`, e editar ou apagar resenha alheia devolve `404`.

## Painel admin (exige role admin)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/admin/tables` | Metadados das 10 tabelas |
| GET | `/admin/:tabela?busca=` | Lista registros |
| POST | `/admin/:tabela` | Insere. Corpo com as colunas |
| PUT | `/admin/:tabela` | Atualiza. Corpo com a chave primária e os campos a alterar |
| DELETE | `/admin/:tabela` | Exclui. Corpo com a chave primária |
| GET | `/admin/queries` | Lista as consultas da etapa 6 |
| GET | `/admin/queries/:id` | Executa a consulta (`q1` a `q7` e `view`) |

Tabelas: `artista`, `produtora`, `filme`, `genero`, `filme_genero`, `usuario`, `avaliacao`, `atua`, `dirige`, `filme_idioma`.

## Exemplos (PowerShell)

Use `curl.exe` (não `curl`) e guarde o JSON em variável:

```powershell
$body = '{"email":"ana.souza@email.com","password":"SenhaLeitor@123"}'
$token = ($body | curl.exe -s -X POST http://localhost:3333/auth/login -H "Content-Type: application/json" --data-binary "@-" | ConvertFrom-Json).token

curl.exe -s http://localhost:3333/movies/trending -H "Authorization: Bearer $token"

$b = '{"mediaId":9,"rate":9,"text":"Ótimo filme"}'
$b | curl.exe -s -X POST http://localhost:3333/reviews -H "Authorization: Bearer $token" -H "Content-Type: application/json" --data-binary "@-"
```

Para gêneros com acento na URL: `[uri]::EscapeDataString("Ação,Ficção Científica")`.
O navegador faz essa codificação sozinho.

Veja os [perfis de banco](banco-de-dados.md) e as [regras de segurança](seguranca.md).