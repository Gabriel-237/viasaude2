/* Modal de análise completa. */

function buildFullAnalysisData() {
  const disease = $('#disease-select')?.value || 'covid';
  const stateA = $('#state-a-select')?.value || 'BR';
  const stateB = $('#state-b-select')?.value || 'SP';
  const period = getSelectedPeriod();
  const cfg = DISEASES[disease];

  const metricsA = getMetrics(stateA, disease, period);
  const metricsB = getMetrics(stateB, disease, period);

  const labelA = stateA === 'BR' ? 'Brasil' : stateA;
  const labelB = stateB === 'BR' ? 'Brasil' : stateB;

  const isNational = stateA === 'BR' || stateB === 'BR';
  const totalCases = stateA === 'BR' ? metricsA.cases : stateB === 'BR' ? metricsB.cases : metricsA.cases + metricsB.cases;
  const totalDeaths = stateA === 'BR' ? metricsA.deaths : stateB === 'BR' ? metricsB.deaths : metricsA.deaths + metricsB.deaths;
  const totalRecovered = stateA === 'BR' ? metricsA.recovered : stateB === 'BR' ? metricsB.recovered : metricsA.recovered + metricsB.recovered;
  const lethality = totalCases ? ((totalDeaths / totalCases) * 100).toFixed(2).replace('.', ',') : '0,00';

  const variation = metricsA.cases === 0 ? 0 : ((metricsB.cases - metricsA.cases) / metricsA.cases) * 100;
  const variationText = `${variation > 0 ? '+' : ''}${variation.toFixed(1).replace('.', ',')}%`;
  const comparisonConclusion = variation > 0
    ? `${labelB} registrou ${variationText} mais casos que ${labelA}`
    : variation < 0
      ? `${labelB} registrou ${variationText} menos casos que ${labelA}`
      : `${labelA} e ${labelB} registraram o mesmo volume de casos`;

  const summary = `Análise de ${cfg.label} (${period.label}) comparando ${labelA} (${formatNumber(metricsA.cases)} casos) e ${labelB} (${formatNumber(metricsB.cases)} casos). No recorte, ${comparisonConclusion}. O consolidado soma ${formatNumber(totalCases)} casos registrados, ${formatNumber(totalRecovered)} recuperados e ${formatNumber(totalDeaths)} óbitos (letalidade de ${lethality}%).`;

  const allDiseasesTable = Object.entries(DISEASES).map(([key, item]) => {
    const cA = getMetrics(stateA, key, period).cases;
    const cB = getMetrics(stateB, key, period).cases;
    const diff = cA === 0 ? null : Number((((cB - cA) / cA) * 100).toFixed(1));
    return {
      disease: item.label,
      cases_a: cA,
      cases_b: cB,
      variation_pct: diff
    };
  });

  return {
    payload: {
      disease,
      state_a: stateA,
      state_b: stateB,
      period: period.label,
      total_cases: totalCases,
      analysis_summary: summary,
      full_analysis: {
        disease_label: cfg.label,
        label_a: labelA,
        label_b: labelB,
        is_national: isNational,
        consolidado: {
          casos: totalCases,
          recuperados: totalRecovered,
          obitos: totalDeaths,
          letalidade: `${lethality}%`
        },
        localidade_a: {
          sigla: labelA,
          casos: metricsA.cases,
          obitos: metricsA.deaths,
          recuperados: metricsA.recovered,
          tendencia_pct: metricsA.trendPct
        },
        localidade_b: {
          sigla: labelB,
          casos: metricsB.cases,
          obitos: metricsB.deaths,
          recuperados: metricsB.recovered,
          tendencia_pct: metricsB.trendPct
        },
        comparativo_agravos: allDiseasesTable
      }
    }
  };
}

function showAnalysisModal(record) {
  let modal = $('#analysis-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'analysis-modal';
    modal.className = 'analysis-modal-overlay';
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('.analysis-modal-close')) modal.style.display = 'none';
    });
    document.body.appendChild(modal);
  }

  const info = record.full_analysis;
  const diseaseLabel = info?.disease_label || DISEASES[record.disease]?.label || record.disease;
  const labelA = info?.label_a || (record.state_a === 'BR' ? 'Brasil' : record.state_a);
  const labelB = info?.label_b || (record.state_b === 'BR' ? 'Brasil' : record.state_b);
  const periodLabel = record.period || '2020 – 2026';

  if (!info) {
    modal.innerHTML = `
      <div class="analysis-modal-card">
        <div class="analysis-modal-header">
          <div>
            <span class="analysis-modal-tag">REGISTRO HISTÓRICO</span>
            <h3>${escapeHtml(diseaseLabel)} · ${escapeHtml(labelA)} × ${escapeHtml(labelB)}</h3>
          </div>
          <button type="button" class="analysis-modal-close">×</button>
        </div>
        <p class="analysis-modal-summary">Este registro antigo foi salvo antes da ativação da análise detalhada. Os filtros foram aplicados no painel para visualização.</p>
      </div>
    `;
    modal.style.display = 'flex';
    return;
  }

  const rowsHtml = (info.comparativo_agravos || []).map((row) => {
    const varStr = row.variation_pct === null ? '—' : `${row.variation_pct > 0 ? '+' : ''}${String(row.variation_pct).replace('.', ',')}%`;
    return `
      <tr>
        <td>${escapeHtml(row.disease)}</td>
        <td>${formatNumber(row.cases_a)}</td>
        <td>${formatNumber(row.cases_b)}</td>
        <td><strong>${varStr}</strong></td>
      </tr>
    `;
  }).join('');

  modal.innerHTML = `
    <div class="analysis-modal-card">
      <div class="analysis-modal-header">
        <div>
          <span class="analysis-modal-tag">ANÁLISE SALVA NO SUPABASE · ${escapeHtml(periodLabel)}</span>
          <h3>${escapeHtml(diseaseLabel)} · ${escapeHtml(labelA)} × ${escapeHtml(labelB)}</h3>
        </div>
        <button type="button" class="analysis-modal-close">×</button>
      </div>

      <p class="analysis-modal-summary">${escapeHtml(record.analysis_summary || '')}</p>

      <div class="analysis-modal-kpis">
        <div class="analysis-kpi-box">
          <span>CASOS REGISTRADOS</span>
          <strong>${formatNumber(info.consolidado.casos)}</strong>
        </div>
        <div class="analysis-kpi-box">
          <span>RECUPERADOS</span>
          <strong>${formatNumber(info.consolidado.recuperados)}</strong>
        </div>
        <div class="analysis-kpi-box">
          <span>ÓBITOS</span>
          <strong>${formatNumber(info.consolidado.obitos)}</strong>
        </div>
        <div class="analysis-kpi-box">
          <span>LETALIDADE</span>
          <strong>${escapeHtml(info.consolidado.letalidade)}</strong>
        </div>
      </div>

      <div class="analysis-modal-split">
        <div class="analysis-loc-box">
          <h4>${escapeHtml(labelA)}</h4>
          <p>Casos: <strong>${formatNumber(info.localidade_a.casos)}</strong></p>
          <p>Óbitos: <strong>${formatNumber(info.localidade_a.obitos)}</strong></p>
          <p>Tendência: <strong>${info.localidade_a.tendencia_pct > 0 ? '+' : ''}${String(info.localidade_a.tendencia_pct).replace('.', ',')}%</strong></p>
        </div>
        <div class="analysis-loc-box">
          <h4>${escapeHtml(labelB)}</h4>
          <p>Casos: <strong>${formatNumber(info.localidade_b.casos)}</strong></p>
          <p>Óbitos: <strong>${formatNumber(info.localidade_b.obitos)}</strong></p>
          <p>Tendência: <strong>${info.localidade_b.tendencia_pct > 0 ? '+' : ''}${String(info.localidade_b.tendencia_pct).replace('.', ',')}%</strong></p>
        </div>
      </div>

      <div class="analysis-modal-table-wrap">
        <h4>Panorama de todos os agravos no mesmo recorte</h4>
        <table class="analysis-modal-table">
          <thead>
            <tr>
              <th>Doença / Agravo</th>
              <th>${escapeHtml(labelA)}</th>
              <th>${escapeHtml(labelB)}</th>
              <th>Variação</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>
  `;

  modal.style.display = 'flex';
}
