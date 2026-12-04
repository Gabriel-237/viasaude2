/* Ponto de entrada: inicialização e registro de eventos. */

async function init() {
  initTheme();
  populateYearSelects();
  populateStates();
  initGuidanceTabs();
  await initMapInteractions();

  const form = $('#comparison-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if ($('#state-a-select').value === $('#state-b-select').value) {
        showToast('Selecione duas localidades diferentes.', true);
        return;
      }
      renderDashboard();
      saveComparison();
    });
  }

  ['#disease-select', '#year-start-select', '#year-end-select', '#state-a-select', '#state-b-select'].forEach((sel) => {
    const control = $(sel);
    if (!control) return;
    control.addEventListener('change', () => {
      if (sel === '#state-a-select' || sel === '#state-b-select') {
        selectedFocusUf = control.value;
      }
      renderDashboard();
    });
  });

  const refreshBtn = $('#refresh-data-btn');
  if (refreshBtn) refreshBtn.addEventListener('click', () => syncRealtimeData(true));

  const toggle = $('#auto-refresh-toggle');
  if (toggle) {
    toggle.addEventListener('change', () => {
      setupRealtimePolling();
      showToast(toggle.checked ? 'Sincronização automática ativada.' : 'Sincronização automática pausada.');
    });
  }

  window.addEventListener('resize', renderDashboard);
  renderDashboard();
  loadHistory();
  syncRealtimeData(false);
  setupRealtimePolling();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
