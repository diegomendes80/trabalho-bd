const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_KEY = "token";

export interface AuthUser {
  id: number | null;
  name: string;
  email: string;
  role: "comum" | "admin";
}

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const login = async (
  email: string,
  password: string,
): Promise<AuthUser> => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message ?? "Erro ao entrar");

  localStorage.setItem(TOKEN_KEY, data.token);
  return data.user;
};

// Restaura a sessão: devolve o usuário do token salvo, ou null
export const getMe = async (): Promise<AuthUser | null> => {
  const token = getToken();
  if (!token) return null;

  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      clearToken();
      return null;
    }
    return (await response.json()).user;
  } catch {
    return null;
  }
};