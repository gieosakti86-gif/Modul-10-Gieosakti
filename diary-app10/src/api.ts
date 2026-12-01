export type User = { id: number; name: string; email: string };
export type Diary = {
  id: number; user_id: number; title: string;
  diary_date: string; body: string; mood: string;
};
export type Draft = Pick<Diary,
  "title" | "diary_date" | "body" | "mood">;
export type LoginResult = { token: string; user: User };

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, method = "GET",
  body?: object, token?: string): Promise<T> {
  const base = process.env.EXPO_PUBLIC_API_URL;
  if (!base) throw new Error("Alamat API belum diatur");
  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(response.status, data.message || "Request gagal");
  }
  return data as T;
}

export function today() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
