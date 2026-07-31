import { toCamelCase, toSnakeCase } from '@/lib/case';
import { apiConfig } from '@/services/api-config';

/**
 * A small fetch wrapper: builds the full URL from apiConfig's base URL,
 * sets JSON headers, parses the response, and throws a clear error on failure.
 */
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const baseUrl = apiConfig.getBaseUrl();
  if (!baseUrl) {
    throw new Error('No API base URL configured. Connect a FastAPI server first.');
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  // Some responses (like DELETE) may have no body at all.
  const text = await res.text();

  if (!res.ok) {
    // FastAPI's HTTPException responses look like { "detail": "message" } —
    // surface that custom message instead of a generic status line, so
    // whatever the backend raised is what the student sees in the UI.
    throw new Error(extractErrorMessage(text) ?? `Request failed: ${res.status} ${res.statusText}`);
  }

  if (!text) return undefined as T;
  const parsed = JSON.parse(text);
  return (apiConfig.getAutoCamelCase() ? toCamelCase(parsed) : parsed) as T;
}

/** Pulls a human-readable message out of an error response body, if there is one. */
function extractErrorMessage(text: string): string | undefined {
  if (!text) return undefined;

  try {
    const body = JSON.parse(text);
    if (typeof body.detail === 'string') return body.detail;
    if (typeof body.message === 'string') return body.message;
  } catch {
    // Response wasn't JSON — nothing to extract.
  }
  return undefined;
}

/** Converts an outgoing body to snake_case first, unless Auto camelCase is turned off. */
function toBody(data: unknown): string {
  return JSON.stringify(apiConfig.getAutoCamelCase() ? toSnakeCase(data) : data);
}

export const http = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: toBody(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: toBody(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
