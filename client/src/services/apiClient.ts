export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code?: string;
  public readonly details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  timeoutMs?: number;
  headers?: Record<string, string>;
}

export async function apiRequest<T = any>(url: string, options: ApiRequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, timeoutMs = 15_000, headers = {} } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const mergedHeaders: Record<string, string> = {
    ...headers
  };

  if (body !== undefined && !mergedHeaders['Content-Type']) {
    mergedHeaders['Content-Type'] = 'application/json';
  }
  if (token) {
    mergedHeaders['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      method,
      headers: mergedHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data?.success === false) {
      throw new ApiClientError(
        data?.message || `Request failed with status ${response.status}`,
        response.status,
        data?.code,
        data?.errors || data?.details
      );
    }

    return data as T;
  } catch (err: any) {
    if (err instanceof ApiClientError) throw err;
    if (err?.name === 'AbortError') {
      throw new ApiClientError('Request timed out. Please try again.', 408, 'TIMEOUT');
    }
    throw new ApiClientError(err?.message || 'Network request failed', 0, 'NETWORK_ERROR');
  } finally {
    clearTimeout(timer);
  }
}

export const apiClient = {
  get: <T = any>(url: string, token?: string | null) => apiRequest<T>(url, { method: 'GET', token }),
  post: <T = any>(url: string, body: unknown, token?: string | null) =>
    apiRequest<T>(url, { method: 'POST', body, token }),
  put: <T = any>(url: string, body: unknown, token?: string | null) =>
    apiRequest<T>(url, { method: 'PUT', body, token }),
  patch: <T = any>(url: string, body: unknown, token?: string | null) =>
    apiRequest<T>(url, { method: 'PATCH', body, token }),
  delete: <T = any>(url: string, token?: string | null) => apiRequest<T>(url, { method: 'DELETE', token })
};
