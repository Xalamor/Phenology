import { firebaseAuth } from "../firebase/client";
import { API_URL } from "./config";

type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  auth?: boolean;
  headers?: Record<string, string>;
};

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function getAuthToken(): Promise<string | null> {
  const user = firebaseAuth.currentUser;

  if (!user) {
    return null;
  }

  return await user.getIdToken();
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    auth = false,
    headers = {},
  } = options;

  const finalHeaders: Record<string, string> = {
    ...headers,
  };

  if (body !== undefined) {
    finalHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = await getAuthToken();

    if (!token) {
      throw new ApiError("User is not authenticated", 401, null);
    }

    finalHeaders["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }).catch((error: unknown) => {
    const message =
      error instanceof Error && error.message
        ? error.message
        : "Network request failed";

    throw new ApiError(
      `Unable to connect to API at ${API_URL}. ${message}`,
      0,
      null
    );
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof (data as { message?: unknown }).message === "string"
        ? (data as { message: string }).message
        : `Request failed with status ${response.status}`;

    throw new ApiError(message, response.status, data);
  }

  return data as T;
}