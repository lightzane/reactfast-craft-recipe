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

  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  }

  // Some responses (like DELETE) may have no body at all.
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export const http = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
