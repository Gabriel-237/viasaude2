/* Integração com a API de dados abertos do Ministério da Saúde e polling. */

function getApiRows(payload, disease) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.records)) return payload.records;
  if (payload && Array.isArray(payload.data)) return payload.data;
  if (payload && Array.isArray(payload.resultados)) return payload.resultados;
  if (payload && payload.hits && Array.isArray(payload.hits.hits)) {
    return payload.hits.hits.map((h) => h._source || h);
  }
  const responseKey = DISEASES[disease]?.responseKey;
  if (payload && responseKey && Array.isArray(payload[responseKey])) return payload[responseKey];
  return null;
}

function findField(record, candidates) {
  const normalized = Object.keys(record).reduce((result, key) => {
    result[key.toLowerCase().replace(/[^a-z0-9]/g, '')] = record[key];
    return result;
  }, {});
  const key = candidates.find((candidate) => normalized[candidate] !== undefined && normalized[candidate] !== null);
  return key ? normalized[key] : null;
}

function aggregateOfficialRows(rows) {
  const output = {};
  let validRecords = 0;

  rows.forEach((rawRow) => {
    if (!rawRow || typeof rawRow !== 'object') return;
    const row = rawRow._source || rawRow;

    if (row.registroAtual === false || row.excluido === true) return;

    const rawUf = findField(row, [
      'estadonotificacao', 'estado', 'estadonotificacaoibge', 'estadoibge',
      'uf', 'siglauf', 'sgufnot', 'sguf', 'sgufinte'
    ]);
    if (rawUf === null) return;

    const ufText = String(rawUf).trim().toUpperCase();
    const state = STATES_META.find(([uf, name, , , ibge]) => (
      ufText === uf || ufText === name.toUpperCase() || ufText === ibge
    ));
    if (!state) return;

    const rawCases = findField(row, ['casosconfirmados', 'confirmados', 'casos', 'quantidade', 'total']);
    const cases = rawCases !== null && Number.isFinite(Number(rawCases)) && Number(rawCases) > 0
      ? Number(rawCases)
      : 1;

    const [uf] = state;
    if (!output[uf]) output[uf] = { cases: 0, deaths: 0 };
    output[uf].cases += cases;
    validRecords += 1;

    const evolucao = String(findField(row, ['evolucaocaso', 'evolucao', 'obitos', 'obitosconfirmados']) || '').toUpperCase();
    if (evolucao === '2' || evolucao.includes('OBITO') || evolucao.includes('ÓBITO')) {
      output[uf].deaths += 1;
    }
  });

  return { output, validRecords };
}

async function syncRealtimeData(isManual = false) {
  const refreshBtn = $('#refresh-data-btn');
  const statusEl = $('#connection-status');
  const liveDot = $('#live-dot');

  if (refreshBtn) refreshBtn.classList.add('is-syncing');
  if (statusEl) statusEl.textContent = 'Sincronizando…';

  const results = await Promise.all(Object.entries(DISEASES).map(async ([disease, config]) => {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}${config.endpoint}${config.query}`, {
        headers: { Accept: 'application/json' }
      }, 5000);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const rows = getApiRows(await response.json(), disease);
      if (!rows || !rows.length) throw new Error('Sem registros');
      const { output, validRecords } = aggregateOfficialRows(rows);
      if (validRecords === 0) throw new Error('Sem UFs válidas');
      return { disease, output, ok: true };
    } catch {
      return { disease, output: null, ok: false };
    }
  }));

  let liveApiCount = 0;
  const freshOverride = {};
  results.forEach((res) => {
    if (res.ok && res.output) {
      liveApiCount += 1;
      freshOverride[res.disease] = res.output;
    }
  });

  liveApiOverride = freshOverride;
  if (liveDot) liveDot.classList.toggle('is-warning', liveApiCount === 0);
  if (statusEl) {
    statusEl.textContent = liveApiCount > 0
      ? 'OpenDataSUS / e-SUS Ao Vivo'
      : 'Base Consolidada MS / e-SUS';
  }
  if (refreshBtn) refreshBtn.classList.remove('is-syncing');

  renderDashboard();

  if (isManual) {
    showToast(liveApiCount > 0
      ? 'Dados atualizados via OpenDataSUS.'
      : 'Dados consolidados com a série histórica oficial do Ministério da Saúde / e-SUS.');
  }
}

function setupRealtimePolling() {
  if (autoRefreshTimer) clearInterval(autoRefreshTimer);
  const toggle = $('#auto-refresh-toggle');
  if (toggle && toggle.checked) {
    autoRefreshTimer = setInterval(() => {
      syncRealtimeData(false);
    }, 60000);
  }
}
