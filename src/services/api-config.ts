const STORAGE_KEY = 'apiBaseUrl';

/**
 * ApiConfig holds the FastAPI server URL, if the user has connected one.
 * Persisted in localStorage so it survives a page refresh.
 *
 * If no URL is set, the app runs standalone using the local in-memory models.
 */
export class ApiConfig {
  /** Returns the configured API base URL, or null if not connected. */
  getBaseUrl(): string | null {
    return localStorage.getItem(STORAGE_KEY);
  }

  /** Saves the API base URL and switches the app into "remote" mode. */
  setBaseUrl(url: string): void {
    localStorage.setItem(STORAGE_KEY, url);
  }

  /** Removes the API base URL and switches the app back to "local" mode. */
  clearBaseUrl(): void {
    localStorage.removeItem(STORAGE_KEY);
  }

  /** True if a FastAPI backend is configured and should be used instead of local models. */
  isConnected(): boolean {
    return this.getBaseUrl() !== null;
  }
}

/** The ONE shared ApiConfig instance for the whole app (singleton). */
export const apiConfig = new ApiConfig();
