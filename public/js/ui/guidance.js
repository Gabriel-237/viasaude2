/* Painel de orientações (prevenção, tratamento, alertas). */

function renderGuidancePanel() {
  const diseaseKey = $('#disease-select')?.value || 'covid';
  const cfg = DISEASES[diseaseKey];
  if (!cfg) return;

  const tagEl = $('#guidance-disease-tag');
  const titleEl = $('#guidance-heading');
  const bodyEl = $('#guidance-content');
  if (tagEl) tagEl.textContent = cfg.label.toUpperCase();
  if (titleEl) titleEl.textContent = `Prevenção e tratamento: ${cfg.label}`;

  if (bodyEl && cfg.guidance) {
    const items = cfg.guidance[activeGuidanceTab] || cfg.guidance.prevention;
    const isAlert = activeGuidanceTab === 'alerts';
    bodyEl.innerHTML = items.map((item) => `
      <div class="guidance-item ${isAlert ? 'is-alert' : ''}">
        <strong>${isAlert ? '⚠' : '•'} ${escapeHtml(item.title)}</strong>
        <p>${escapeHtml(item.text)}</p>
      </div>
    `).join('');
  }
}

function initGuidanceTabs() {
  document.querySelectorAll('.guidance-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.guidance-tab').forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      activeGuidanceTab = tab.dataset.guidanceTab || 'prevention';
      renderGuidancePanel();
    });
  });
}
