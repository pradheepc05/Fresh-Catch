import { addRequestInterceptor, addResponseInterceptor } from '../client';
import { getTokenStorageKeys } from '../apiService';

export function installDefaultInterceptors(): void {
  addRequestInterceptor((url, config) => {
    const keys = getTokenStorageKeys();
    const token =
      typeof window !== 'undefined' ? window.localStorage.getItem(keys.access) : null;
    if (token) {
      config.headers = {
        ...(config.headers || {}),
        Authorization: `Bearer ${token}`,
      };
    }
    return { url, config };
  });

  addResponseInterceptor((response) => {
    if (response.status === 401 && typeof window !== 'undefined') {
      console.warn('API returned 401 Unauthorized');
    }
    return response;
  });
}
