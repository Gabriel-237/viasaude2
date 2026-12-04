/* Histórico de comparações: o navegador fala só com a API Node (/api/history).
   Nenhuma credencial do banco existe no front-end. */

function notifyHistoryChanged() {
  window.dispatchEvent(new CustomEvent('history:refresh'));
}

async function readApiError(response) {
  try {
    const body = await response.json();
    if (body && body.error) return body.error;
  } catch { /* corpo não-JSON */ }
  return `HTTP ${response.status}`;
}

async function loadHistory() {
  // A lista é renderizada pelo componente React; aqui só pedimos atualização.
  notifyHistoryChanged();
}

async function saveComparison() {
  const { payload } = buildFullAnalysisData();

  try {
    const response = await fetchWithTimeout(HISTORY_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    }, 10000);

    if (!response.ok) throw new Error(await readApiError(response));

    const savedRecord = await response.json();
    showToast('Análise completa salva com sucesso!');
    showAnalysisModal(savedRecord);
    notifyHistoryChanged();
  } catch (error) {
    showToast(`Erro ao salvar análise: ${error.message}`, true);
  }
}
