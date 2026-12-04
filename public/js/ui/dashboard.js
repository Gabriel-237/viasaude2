/* Orquestra a renderização completa da dashboard. */

function renderDashboard() {
  const stateA = $('#state-a-select')?.value || 'BR';
  const stateB = $('#state-b-select')?.value || 'SP';
  const disease = $('#disease-select')?.value || 'covid';
  const period = getSelectedPeriod();

  const activeBadge = $('#active-period-badge');
  const barBadge = $('#bar-period-badge');
  const tableBadge = $('#table-period-badge');
  if (activeBadge) activeBadge.textContent = `PERÍODO · ${period.label}`;
  if (barBadge) barBadge.textContent = period.label;
  if (tableBadge) tableBadge.textContent = period.label;

  renderGuidancePanel();
  renderKpis();
  renderMapDetail(selectedFocusUf);
  renderBarLegend();
  renderTable();

  const lineLabel = $('#line-disease-label');
  const legA = $('#line-legend-a');
  const legB = $('#line-legend-b');
  if (lineLabel) lineLabel.textContent = DISEASES[disease].label.toUpperCase();
  if (legA) legA.textContent = stateA === 'BR' ? 'Brasil' : stateA;
  if (legB) legB.textContent = stateB === 'BR' ? 'Brasil' : stateB;

  drawBarChart();
  drawLineChart();

  const updatedEl = $('#last-updated');
  if (updatedEl) {
    const timeFormatted = new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(new Date());
    updatedEl.textContent = `DATASUS / e-SUS · ${timeFormatted}`;
  }
}
