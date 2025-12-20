export const apiClient = {
  async request(url, options = {}, token = null) {
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });
    
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText || 'Network response was not ok');
    }
    
    const contentType = response.headers.get("content-type");

    if (contentType?.includes("application/json")) {
        return response.json();
    }
    
    return response.text();
  },

  get(url, token) { return this.request(url, {}, token); },
  post(url, data, token) { 
    return this.request(url, { method: 'POST', body: JSON.stringify(data) }, token); 
  }
};