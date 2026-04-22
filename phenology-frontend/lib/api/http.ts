import { firebaseAuth } from "@/lib/firebase/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.trim();

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not set");
}

export type ApiRequestOptions = RequestInit & {
  headers?: HeadersInit;
  auth?: boolean;
};

async function getFirebaseIdToken(): Promise<string | null> {
  const user = firebaseAuth.currentUser;

  if (!user) {
    return null;
  }

  return user.getIdToken();
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { auth = true, headers: rawHeaders, ...restOptions } = options;

  const headers = new Headers(rawHeaders ?? {});
  const isFormData =
    typeof FormData !== "undefined" && restOptions.body instanceof FormData;

  if (auth) {
    const token = await getFirebaseIdToken();

    if (!token) {
      throw new Error("Unauthorized");
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  if (!isFormData && restOptions.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...restOptions,
    headers,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const errorData = await response.json();
      if (errorData?.message) {
        message = errorData.message;
      }
    } catch {
      // ignore json parse errors
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }

  return (await response.text()) as T;
}