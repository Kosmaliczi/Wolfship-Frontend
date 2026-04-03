import { API_PREFIX } from "@/utils/constants";
import { getErrorMessage } from "@/utils/errorUtils";

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

export async function apiRequest(path, { method = "GET", token, body } = {}) {
  const response = await fetch(`${API_PREFIX}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get("content-type") || "";
  const hasJson = contentType.includes("application/json");
  const payload = hasJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(payload, `HTTP_${response.status}`),
      response.status,
      payload
    );
  }

  if (response.status === 204) return null;
  return payload;
}