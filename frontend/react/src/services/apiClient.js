import { API_PREFIX } from "../utils/constants.js";
import { getErrorMessage } from "../utils/errorUtils.js";

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

export async function apiRequest(path, { method = "GET", token, body, responseType = "json" } = {}) {
  const response = await fetch(`${API_PREFIX}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    const hasJson = contentType.includes("application/json");
    const payload = hasJson ? await response.json() : null;
    throw new ApiError(
      getErrorMessage(payload, `HTTP_${response.status}`),
      response.status,
      payload
    );
  }

  if (response.status === 204) return null;

  // Obsługa różnych typów odpowiedzi
  if (responseType === "blob") {
    return await response.blob();
  }

  const contentType = response.headers.get("content-type") || "";
  const hasJson = contentType.includes("application/json");
  const payload = hasJson ? await response.json() : null;

  return payload;
}