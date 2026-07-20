let API_URL = (import.meta as any).env.VITE_API_URL;
if (!API_URL || API_URL.includes("seusite.com")) {
  API_URL = "/api.php";
}

export const apiFetch = async (endpoint: string, options?: RequestInit) => {
  const response = await fetch(`${API_URL}?endpoint=${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }
  
  // Try parsing as JSON, handle HTML errors explicitly
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse JSON response. Received text:", text.substring(0, 200));
    throw new Error("Invalid response from server");
  }
};

export const api = {
  get: (endpoint: string) => apiFetch(endpoint),
  post: (endpoint: string, data: any) => apiFetch(endpoint, { method: 'POST', body: JSON.stringify(data) }),
  put: (endpoint: string, data: any) => apiFetch(endpoint, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (endpoint: string) => apiFetch(endpoint, { method: 'DELETE' }),
};
