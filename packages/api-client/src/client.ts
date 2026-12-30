export interface RequestConfig extends RequestInit {
  baseUrl?: string;
}

export type RequestInterceptor = (
  url: string,
  config: RequestInit,
) => { url: string; config: RequestInit };

export type ResponseInterceptor = (response: Response) => Response | Promise<Response>;

const defaultBaseUrl: string =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_URL) || '/api/v1';

const requestInterceptors: RequestInterceptor[] = [];
const responseInterceptors: ResponseInterceptor[] = [];

export function addRequestInterceptor(interceptor: RequestInterceptor): void {
  requestInterceptors.push(interceptor);
}

export function addResponseInterceptor(interceptor: ResponseInterceptor): void {
  responseInterceptors.push(interceptor);
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestConfig = {},
): Promise<T> {
  const { baseUrl = defaultBaseUrl, ...rest } = options;
  let url = `${baseUrl}${endpoint}`;
  let config: RequestInit = {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(rest.headers || {}),
    },
  };

  for (const interceptor of requestInterceptors) {
    const next = interceptor(url, config);
    url = next.url;
    config = next.config;
  }

  let response = await fetch(url, config);

  for (const interceptor of responseInterceptors) {
    response = await interceptor(response);
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Request failed');
    throw new Error(errorText || `HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}
