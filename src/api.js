export const API_URL = (import.meta?.env?.VITE_API_URL) || "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const detail =
      data?.detail ||
      (Array.isArray(data?.non_field_errors) && data.non_field_errors[0]) ||
      `HTTP ${res.status}`;
    const err = new Error(detail);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

// логин через JWT + запрос текущего пользователя
export async function login(username, password) {
  // 1) получаем access/refresh
  const tokens = await request("/api/auth/jwt/create/", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

  // 2) получаем /api/auth/me/ с access-токеном
  const me = await request("/api/auth/me/", {
    headers: {
      Authorization: `Bearer ${tokens.access}`,
    },
  });

  return { me, tokens };
}