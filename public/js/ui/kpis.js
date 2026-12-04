/* Indicadores (KPIs) com animação numérica. */

function animateNumber(element, targetValue) {
  if (!element) return;
  const duration = 320;
  const startText = element.dataset.rawValue ? Number(element.dataset.rawValue) : targetValue * 0.88;
  const startValue = Number.isFinite(startText) ? startText : 0;
  const startTime = performance.now();
  element.dataset.rawValue = String(targetValue);

  function frame(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = startValue + (targetValue - startValue) * eased;
    element.textContent = formatNumber(current);
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function renderKpis() {
  const disease = $('#disease-select')?.value || 'covid';
  const stateA = $('#state-a-select')?.value || 'BR';
  const stateB = $('#state-b-select')?.value || 'SP';
  const period = getSelectedPeriod();

  const a = getMetrics(stateA, disease, period);
  const b = getMetrics(stateB, disease, period);

  const isNational = stateA === 'BR' || stateB === 'BR';
  const cases = stateA === 'BR' ? a.cases : stateB === 'BR' ? b.cases : a.cases + b.cases;
  const deaths = stateA === 'BR' ? a.deaths : stateB === 'BR' ? b.deaths : a.deaths + b.deaths;
  const recovered = stateA === 'BR' ? a.recovered : stateB === 'BR' ? b.recovered : a.recovered + b.recovered;

  animateNumber($('#kpi-cases'), cases);
  animateNumber($('#kpi-recovered'), recovered);
  animateNumber($('#kpi-deaths'), deaths);

  const lethalityEl = $('#kpi-lethality');
  if (lethalityEl) {
    lethalityEl.textContent = `${cases ? ((deaths / cases) * 100).toFixed(2).replace('.', ',') : '0,00'}%`;
  }
  const noteEl = $('#kpi-cases-note');
  if (noteEl) {
    noteEl.textContent = isNational
      ? `${DISEASES[disease].label} · Consolidado Nacional (Brasil)`
      : `${DISEASES[disease].label} · ${stateA} e ${stateB}`;
  }
}
