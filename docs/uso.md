# Como usar a aplicação

[← Voltar ao índice](../README.md) · Anterior: [Instalação](instalacao.md)

## Login

Acesse `http://localhost:5173`. Sem sessão, a aplicação redireciona para `/login`.
Informe e-mail e senha (veja as [credenciais de teste](../README.md#credenciais-de-teste)).
A sessão dura 1 hora e é restaurada ao recarregar a página.

## Usuário comum

### Catálogo (home)
- **Destaque:** carrossel com os 5 filmes mais bem avaliados do banco, que avança sozinho a cada 5 segundos.
- **Em alta:** os filmes com maior média de nota.
- **Recomendados:** filmes de Ação e Ficção Científica.
- **Resenhas recentes:** últimas resenhas da comunidade.

### Buscar
Clique na barra de busca do cabeçalho. Abre um modal com um campo de busca. Os resultados aparecem enquanto você digita
e clicar em um filme abre a página dele.

### Página do filme
Mostra sinopse, gêneros, ficha técnica (direção, ano, duração), produtora e as resenhas da comunidade.

### Escrever uma resenha
Há dois caminhos:
1. Em qualquer filme, clique em **Deixar Resenha**.
2. No cabeçalho, clique em **Log Resenha**, busque o filme e selecione-o.

Escolha a nota (de 0,5 a 5 estrelas), escreva o texto e clique em **Enviar Resenha**.
A nota e o texto são obrigatórios. A resenha aparece imediatamente nas listas.

### Perfil
Clique no avatar do cabeçalho. Em **Minhas Resenhas**:
- **Lápis:** edita nota e texto.
- **Lixeira:** apaga, com confirmação.

Você só consegue editar e apagar as **suas** resenhas.

### Sair
Ícone de saída no cabeçalho.

## Administrador

Entre com a conta de administrador. O avatar e o ícone de escudo levam ao painel em `/admin`.
O administrador não escreve resenhas (ele não é um registro da tabela `usuario`).

### Aba Tabelas
Escolha uma tabela na barra lateral (as 10 do banco). Para cada uma:
- **Listar:** os registros aparecem em tabela, com datas em `dd/mm/aaaa`, notas formatadas e campos vazios como `—`.
- **Buscar:** campo de busca em colunas de texto.
- **Novo registro:** formulário gerado a partir das colunas da tabela.
- **Editar:** o lápis da linha. A chave primária não é editável.
- **Excluir:** a lixeira, com confirmação.

Erros do banco aparecem em português. Exemplo: excluir a produtora 1, que tem filmes, mostra que a operação
foi bloqueada por chave estrangeira.

### Aba Consultas
Executa as 7 consultas da etapa 6 e a view `vw_resumo_filmes_destaque`, mostrando o resultado em tabela.
Uma consulta pode vir vazia (por exemplo, a 7), e isso é um resultado válido.

Veja os detalhes técnicos em [Arquitetura](arquitetura.md).