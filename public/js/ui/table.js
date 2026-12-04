/* Legenda das barras e tabela comparativa. */

function renderBarLegend() {
  const legend = $('#bar-legend');
  const stateA = $('#state-a-select')?.value || 'BR';
  const stateB = $('#state-b-select')?.value || 'SP';
  if (!legend) return;
  legend.innerHTML = `
    <span><i class="legend-dot" style="background:#3185b8"></i>${escapeHtml(stateA === 'BR' ? 'Brasil' : stateA)}</span>
    <span><i class="legend-dot" style="background:#37b5ae"></i>${escapeHtml(stateB === 'BR' ? 'Brasil' : stateB)}</span>`;
}

function renderTable() {
  const stateA = $('#state-a-select')?.value || 'BR';
  const stateB = $('#state-b-select')?.value || 'SP';
  const thA = $('#table-state-a');
  const thB = $('#table-state-b');
  const tbody = $('#comparison-table');
  const labelA = stateA === 'BR' ? 'Brasil' : stateA;
  const labelB = stateB === 'BR' ? 'Brasil' : stateB;
  if (thA) thA.textContent = labelA;
  if (thB) thB.textContent = labelB;
  if (!tbody) return;

  tbody.innerHTML = Object.entries(DISEASES).map(([key, disease]) => {
    const casesA = getMetrics(stateA, key).cases;
    const casesB = getMetrics(stateB, key).cases;
    const variation = casesA === 0 ? null : ((casesB - casesA) / casesA) * 100;
    const variationClass = variation === null || variation === 0 ? 'neutral' : variation > 0 ? 'up' : 'down';
    const variationText = variation === null ? '—' : `${variation > 0 ? '+' : ''}${variation.toFixed(1).replace('.', ',')}%`;
    const chipClass = variation > 0 ? 'higher' : variation < 0 ? 'lower' : 'equal';
    const chipLabel = variation > 0 ? `${labelB} maior` : variation < 0 ? `${labelB} menor` : 'Igual';

    return `<tr>
      <td><span class="disease-cell"><i class="disease-dot" style="background:${disease.color}"></i>${disease.label}</span></td>
      <td>${formatNumber(casesA)}</td>
      <td>${formatNumber(casesB)}</td>
      <td><span class="variation ${variationClass}">${variationText}</span></td>
      <td><span class="status-chip ${chipClass}">${chipLabel}</span></td>
    </tr>`;
  }).join('');
}
