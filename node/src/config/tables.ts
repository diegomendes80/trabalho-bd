export interface Column {
  name: string;
  label: string;
  type: "int" | "text" | "date" | "numeric";
  required?: boolean;
  textarea?: boolean;
}

export interface TableDef {
  label: string;
  pk: string[]; // colunas da chave primária
  columns: Column[];
  orderBy: string;
}

export const TABLES: Record<string, TableDef> = {
  artista: {
    label: "Artistas",
    pk: ["codigo_artista"],
    orderBy: "codigo_artista",
    columns: [
      { name: "codigo_artista", label: "Código", type: "int", required: true },
      { name: "nome", label: "Nome", type: "text", required: true },
      { name: "data_nascimento", label: "Nascimento", type: "date" },
      { name: "nacionalidade", label: "Nacionalidade", type: "text" },
      { name: "biografia", label: "Biografia", type: "text", textarea: true },
    ],
  },
  produtora: {
    label: "Produtoras",
    pk: ["codigo_produtora"],
    orderBy: "codigo_produtora",
    columns: [
      { name: "codigo_produtora", label: "Código", type: "int", required: true },
      { name: "nome", label: "Nome", type: "text", required: true },
      { name: "pais_origem", label: "País de origem", type: "text" },
      { name: "ano_fundacao", label: "Ano de fundação", type: "int" },
    ],
  },
  filme: {
    label: "Filmes",
    pk: ["codigo_filme"],
    orderBy: "codigo_filme",
    columns: [
      { name: "codigo_filme", label: "Código", type: "int", required: true },
      { name: "titulo", label: "Título", type: "text", required: true },
      { name: "titulo_original", label: "Título original", type: "text" },
      { name: "classificacao_indicativa", label: "Classificação", type: "text" },
      { name: "sinopse", label: "Sinopse", type: "text", textarea: true },
      { name: "duracao", label: "Duração (min)", type: "int" },
      { name: "ano_lancamento", label: "Ano de lançamento", type: "int" },
      { name: "codigo_produtora", label: "Cód. produtora", type: "int", required: true },
    ],
  },
  genero: {
    label: "Gêneros",
    pk: ["codigo_genero"],
    orderBy: "codigo_genero",
    columns: [
      { name: "codigo_genero", label: "Código", type: "int", required: true },
      { name: "nome", label: "Nome", type: "text", required: true },
      { name: "descricao", label: "Descrição", type: "text", textarea: true },
    ],
  },
  filme_genero: {
    label: "Filme × Gênero",
    pk: ["codigo_filme", "codigo_genero"],
    orderBy: "codigo_filme, codigo_genero",
    columns: [
      { name: "codigo_filme", label: "Cód. filme", type: "int", required: true },
      { name: "codigo_genero", label: "Cód. gênero", type: "int", required: true },
    ],
  },
  usuario: {
    label: "Usuários",
    pk: ["codigo_usuario"],
    orderBy: "codigo_usuario",
    columns: [
      { name: "codigo_usuario", label: "Código", type: "int", required: true },
      { name: "nome", label: "Nome", type: "text", required: true },
      { name: "email", label: "Email", type: "text", required: true },
      { name: "usuario", label: "Usuário", type: "text", required: true },
      { name: "data_nascimento", label: "Nascimento", type: "date" },
    ],
  },
  avaliacao: {
    label: "Avaliações",
    pk: ["codigo_avaliacao"],
    orderBy: "codigo_avaliacao",
    columns: [
      { name: "codigo_avaliacao", label: "Código", type: "int", required: true },
      { name: "nota", label: "Nota (0-10)", type: "numeric", required: true },
      { name: "comentario", label: "Comentário", type: "text", textarea: true },
      { name: "data", label: "Data", type: "date", required: true },
      { name: "codigo_filme", label: "Cód. filme", type: "int", required: true },
      { name: "codigo_usuario", label: "Cód. usuário", type: "int", required: true },
    ],
  },
  atua: {
    label: "Atuações",
    pk: ["codigo_artista", "codigo_filme"],
    orderBy: "codigo_filme, codigo_artista",
    columns: [
      { name: "codigo_artista", label: "Cód. artista", type: "int", required: true },
      { name: "codigo_filme", label: "Cód. filme", type: "int", required: true },
      { name: "papel", label: "Papel", type: "text" },
    ],
  },
  dirige: {
    label: "Direções",
    pk: ["codigo_artista", "codigo_filme"],
    orderBy: "codigo_filme, codigo_artista",
    columns: [
      { name: "codigo_artista", label: "Cód. artista", type: "int", required: true },
      { name: "codigo_filme", label: "Cód. filme", type: "int", required: true },
    ],
  },
  filme_idioma: {
    label: "Idiomas dos filmes",
    pk: ["codigo_filme", "idioma"],
    orderBy: "codigo_filme, idioma",
    columns: [
      { name: "codigo_filme", label: "Cód. filme", type: "int", required: true },
      { name: "idioma", label: "Idioma", type: "text", required: true },
    ],
  },
};