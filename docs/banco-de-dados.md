# Banco de dados

[← Voltar ao índice](../README.md) · Anterior: [API](api.md) · Próximo: [Segurança](seguranca.md)

PostgreSQL, banco `cinematica`. Os scripts das etapas 5 e 6 são a fonte da verdade e **não foram alterados**.

## Tabelas (etapa 5)

| Tabela | Chave primária | Observações |
|---|---|---|
| `artista` | `codigo_artista` | Atores e diretores |
| `produtora` | `codigo_produtora` | `ano_fundacao >= 1800` |
| `filme` | `codigo_filme` | FK para `produtora`; classificação em (`L`,10,12,14,16,18) |
| `genero` | `codigo_genero` | Nomes sem acento (`Acao`, `Ficcao Cientifica`) |
| `filme_genero` | (`codigo_filme`, `codigo_genero`) | N:N entre filme e gênero |
| `usuario` | `codigo_usuario` | `email` e `usuario` únicos. Sem senha |
| `avaliacao` | `codigo_avaliacao` | Nota de 0 a 10 (`NUMERIC(3,1)`), FK para filme e usuário |
| `atua` | (`codigo_artista`, `codigo_filme`) | Inclui o papel |
| `dirige` | (`codigo_artista`, `codigo_filme`) | |
| `filme_idioma` | (`codigo_filme`, `idioma`) | |

Todas as tabelas são editáveis no painel admin, inclusive as que a aplicação do usuário não usa
(`artista`, `atua`, `filme_idioma`, `produtora` etc.).

## Perfis de acesso (etapa 6)

| Role | Permissão | Uso na aplicação |
|---|---|---|
| `admin_filmes` | Controle total do banco | Painel admin e escrita de resenhas |
| `leitor_filmes` | Somente `SELECT` | Catálogo, resenhas e busca de e-mail no login |

Mesmo que haja um erro no código, o PostgreSQL recusaria uma escrita feita pelo `leitor_filmes`.

## Como o back conversa com o banco

Tudo passa por `node/src/db.ts`:

```ts
query("reader", "SELECT ... WHERE codigo_filme = $1", [id]);   // leitura
query("admin",  "INSERT INTO avaliacao ... VALUES ($1, $2)", [...]); // escrita
```

- O primeiro argumento escolhe o pool (e, portanto, o usuário do PostgreSQL).
- `$1, $2` mantêm os valores separados do SQL, o que impede SQL injection.
- O pool reaproveita conexões abertas.

## Conversões entre banco e aplicação

| Banco | Aplicação |
|---|---|
| `titulo` | `name` |
| `ano_lancamento` | `releaseYear` |
| `duracao` | `minuteDuration` |
| `nota` (0 a 10) | estrelas (0 a 5): divide por 2 ao ler, multiplica por 2 ao gravar |
| `Acao`, `Ficcao Cientifica` | `Ação`, `Ficção Científica` |

## Consultas da etapa 6

Executadas na aba **Consultas** do painel, a partir de `node/src/config/queries.ts`:

1. Filmes com nota média acima de 8
2. Diretores que dirigiram mais de um gênero
3. Atores que trabalharam juntos
4. Média da classificação indicativa
5. Países de origem das produtoras
6. Filmes com pelo menos uma avaliação
7. Filmes BR/EUA com média maior que a maior nota do Japão
8. View `vw_resumo_filmes_destaque`

## Observações

- `avaliacao.codigo_avaliacao` é um `INT` sem sequência. O novo código é calculado como `MAX + 1`.
  Em uso simultâneo pesado isso poderia colidir; para este trabalho é aceitável.
- A procedure `sp_registrar_avaliacao` citada no script de permissões não existe no banco e não é usada.

Veja [Segurança](seguranca.md).