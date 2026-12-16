const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Fetch wrapper for backend API requests.
 */
export async function fetchApi(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const error = new Error(
      errorBody.error || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.code = errorBody.code;
    throw error;
  }

  return response.json();
}

export function getHealthStatus(warm = false) {
  return fetchApi(warm ? '/api/health?warm=1' : '/api/health');
}
