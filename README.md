# Cinemática

Catálogo de filmes com resenhas, desenvolvido para a disciplina **Banco de Dados 1** (UFC).
O usuário navega pelo catálogo, busca filmes e escreve resenhas. O administrador gerencia
todas as tabelas do banco e executa as consultas da etapa 6 por um painel próprio.

**Equipe:** Iuri Fernandes Bastos, David Baima Monte, Diego Mendes de Freitas e João Otávio Brasil Nascimento.

## Visão rápida

- **Front-end:** React + TypeScript + Vite, MUI e SCSS (`views/trabalho-bd`).
- **Back-end:** Node.js + Express + TypeScript (`node`).
- **Banco:** PostgreSQL, banco `cinematica` (scripts em `database`).
- **Imagens:** os pôsteres e banners vêm da API do TMDB. Todo o resto vem do nosso banco.

```
Navegador (React) ──HTTP + JWT──▶ API Express ──SQL──▶ PostgreSQL
```

## Documentação

| Página | Conteúdo |
|---|---|
| [Instalação](docs/instalacao.md) | Pré-requisitos, criação do banco, variáveis de ambiente e como rodar |
| [Como usar](docs/uso.md) | Passo a passo para usuário comum e para o administrador |
| [Arquitetura](docs/arquitetura.md) | Visão geral e o caminho de uma requisição |
| [Back-end](docs/backend.md) | Cada camada e cada arquivo da API |
| [API](docs/api.md) | Lista de rotas, permissões e exemplos |
| [Banco de dados](docs/banco-de-dados.md) | Tabelas, perfis de acesso e como o back conversa com o PostgreSQL |
| [Segurança](docs/seguranca.md) | Login, JWT, perfis, SQL injection e limitações assumidas |
| [Front-end](docs/frontend.md) | Estrutura de pastas, rotas e como o front consome a API |

## Credenciais de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Usuário comum | `ana.souza@email.com` | `SenhaLeitor@123` |
| Administrador | `admin@cinematica.com` | `SenhaAdmin@123` |

São as senhas dos roles do PostgreSQL definidos no script da etapa 6 (veja [Segurança](docs/seguranca.md)).
Troque-as em qualquer ambiente que não seja o de demonstração.

## Escopo desta versão

- Apenas **filmes** (o esquema da etapa 5 não tem séries).
- A lista "Minha Lista" (salvos) não faz parte desta versão.
- Os dois scripts SQL das etapas 5 e 6 **não foram alterados**. A aplicação foi adaptada a eles.