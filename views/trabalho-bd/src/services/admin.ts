
import { getToken } from "./auth";

const API_URL = import.meta.env.VITE_API_URL;

export interface AdminColumn {
  name: string;
  label: string;
  type: "int" | "numeric" | "date" | "text";
  required?: boolean;
  textarea?: boolean;
}

export interface AdminTableDefinition {
  label: string;
  pk: string[];
  orderBy: string;
  columns: AdminColumn[];
}

export type AdminTables = Record<string, AdminTableDefinition>;

export type AdminRow = Record<string, unknown>;

const request = async <T>(
  path: string,
  options: RequestInit = {},
): Promise<T> => {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message ?? "Erro na operação administrativa");
  }

  return data as T;
};

// Busca os metadados das tabelas
export const getAdminTables = () =>
  request<AdminTables>("/admin/tables");

// Lista os registros de uma tabela
export const getAdminRows = (tabela: string, busca?: string) => {
  const params = busca
    ? `?busca=${encodeURIComponent(busca)}`
    : "";

  return request<AdminRow[]>(`/admin/${encodeURIComponent(tabela)}${params}`);
};

// Cadastra um registro
export const createAdminRow = (tabela: string, data: AdminRow) =>
  request<AdminRow>(`/admin/${encodeURIComponent(tabela)}`, {
    method: "POST",
    body: JSON.stringify(data),
  });

// Atualiza um registro
export const updateAdminRow = (tabela: string, data: AdminRow) =>
  request<AdminRow>(`/admin/${encodeURIComponent(tabela)}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

// Exclui um registro usando sua chave primária
export const deleteAdminRow = (tabela: string, pk: AdminRow) =>
  request<AdminRow>(`/admin/${encodeURIComponent(tabela)}`, {
    method: "DELETE",
    body: JSON.stringify(pk),
  });


  export interface AdminQueryInfo {
  id: string;
  title: string;
  description: string;
}

export const getAdminQueries = () =>
  request<AdminQueryInfo[]>("/admin/queries");

export const runAdminQuery = (id: string) =>
  request<AdminRow[]>(`/admin/queries/${encodeURIComponent(id)}`);