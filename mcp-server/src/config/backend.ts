
import dotenv from "dotenv";


dotenv.config();

const BACKEND_API_URL = process.env.BACKEND_API_URL;
const ADMIN_JWT_TOKEN = process.env.ADMIN_JWT_TOKEN;

interface BackendRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  token?: string;
}

export const callBackend = async ({
  method = "GET",
  path,
  query,
  body,
  token,
}: BackendRequestOptions) => {
  if (!BACKEND_API_URL) {
    throw new Error("BACKEND_API_URL is missing");
  }

  const url = new URL(`${BACKEND_API_URL}${path}`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token ?? ADMIN_JWT_TOKEN}`,
      "Content-Type": "application/json",
    },
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  });

  const responseText = await response.text();

  let data: unknown;

  try {
    data = JSON.parse(responseText);
  } catch {
    data = responseText;
  }

  if (!response.ok) {
    throw new Error(
      `Backend API Error (${response.status}): ${
        typeof data === "string" ? data : JSON.stringify(data)
      }`
    );
  }

  return data;
};
