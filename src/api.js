/* Cliente da API Node. Só usa caminhos relativos: nada de chaves no navegador. */

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { Accept: 'application/json', ...(options.headers || {}) }
  });
  if (!response.ok) {
    let message = `Erro ${response.status}`;
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
    } catch { /* corpo vazio */ }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

export const fetchHistory = (signal) => request('/api/history', { signal });

export const deleteHistoryItem = (id) =>
  request(`/api/history/${encodeURIComponent(id)}`, { method: 'DELETE' });
