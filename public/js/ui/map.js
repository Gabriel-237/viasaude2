/* Mapa do Brasil (TopoJSON/IBGE), zoom, detalhe lateral e interações. */

const LABEL_OFFSET = {
  RN: [6, -2],
  PB: [8, 0],
  PE: [6, 1],
  AL: [9, 2],
  SE: [8, 3],
  ES: [6, 2],
  RJ: [5, 4],
  DF: [0, -8],
  GO: [-4, 5],
  SC: [3, 2]
};

function renderBrazilMap() {
  const mapSvg = $('#brazil-map');
  if (!mapSvg) return;

  const activeDisease = $('#disease-select')?.value || 'covid';
  const stateA = $('#state-a-select')?.value || 'BR';
  const stateB = $('#state-b-select')?.value || 'SP';

  const highlightEl = $('#map-disease-highlight');
  if (highlightEl) highlightEl.textContent = DISEASES[activeDisease].label;

  let countUp = 0;
  let countStable = 0;
  let countDown = 0;

  STATES_META.forEach(([uf]) => {
    const metrics = getMetrics(uf, activeDisease);
    const trend = getTrendCategory(metrics.trendPct);
    if (trend.key === 'up') countUp += 1;
    else if (trend.key === 'down') countDown += 1;
    else countStable += 1;

    const shape = mapSvg.querySelector(`[data-uf="${uf}"]`);
    if (!shape) return;

    shape.classList.remove('trend-up', 'trend-stable', 'trend-down');
    shape.classList.add(trend.cssClass);

    const isFocused = uf === selectedFocusUf;
    const isSelected = uf === stateA || uf === stateB;
    shape.classList.toggle('is-hovered', isFocused);
    shape.classList.toggle('is-selected', isSelected);
  });

  const upEl = $('#count-trend-up');
  const stableEl = $('#count-trend-stable');
  const downEl = $('#count-trend-down');
  if (upEl) upEl.textContent = String(countUp);
  if (stableEl) stableEl.textContent = String(countStable);
  if (downEl) downEl.textContent = String(countDown);
}

function renderMapDetail(uf) {
  const isBrazil = uf === 'BR';
  const stateEntry = isBrazil
    ? ['BR', 'Brasil (Consolidado)', 'Nacional', TOTAL_BRAZIL_POP]
    : STATES_META.find(([code]) => code === uf);
  if (!stateEntry) return;

  selectedFocusUf = uf;
  const [, stateName, region, popThousands] = stateEntry;
  const activeDisease = $('#disease-select')?.value || 'covid';
  const activeMetrics = getMetrics(uf, activeDisease);
  const trend = getTrendCategory(activeMetrics.trendPct);

  const regionEl = $('#map-state-region');
  const nameEl = $('#map-state-name');
  const ufEl = $('#map-state-uf');
  if (regionEl) regionEl.textContent = isBrazil ? 'PANORAMA NACIONAL' : `REGIÃO ${region.toUpperCase()}`;
  if (nameEl) nameEl.textContent = isBrazil ? 'Brasil (Todo o país)' : `${stateName} (${uf})`;
  if (ufEl) ufEl.textContent = uf;

  const banner = $('#map-trend-banner');
  if (banner) banner.className = `jn-trend-banner ${trend.key}`;
  const arrowEl = $('#map-trend-arrow');
  const labelEl = $('#map-trend-label');
  const deltaEl = $('#map-trend-delta');
  if (arrowEl) arrowEl.textContent = trend.arrow;
  if (labelEl) labelEl.textContent = `${trend.label} · ${DISEASES[activeDisease].label}`;
  const sign = activeMetrics.trendPct > 0 ? '+' : '';
  if (deltaEl) deltaEl.textContent = `Variação de ${sign}${activeMetrics.trendPct.toFixed(1).replace('.', ',')}%`;

  const diseaseKeys = Object.keys(DISEASES);
  let totalCases = 0;
  diseaseKeys.forEach((key) => {
    totalCases += getMetrics(uf, key).cases;
  });

  const incidenceRate = ((totalCases / (popThousands * 1000)) * 100000).toFixed(1).replace('.', ',');
  const totalEl = $('#map-total-cases');
  const incEl = $('#map-incidence-rate');
  if (totalEl) totalEl.textContent = formatNumber(totalCases);
  if (incEl) incEl.textContent = incidenceRate;

  const listEl = $('#map-disease-list');
  if (listEl) {
    listEl.innerHTML = diseaseKeys.map((key) => {
      const config = DISEASES[key];
      const metrics = getMetrics(uf, key);
      const lethality = metrics.cases ? ((metrics.deaths / metrics.cases) * 100).toFixed(2).replace('.', ',') : '0,00';
      const sharePct = totalCases > 0 ? Math.max(5, Math.round((metrics.cases / totalCases) * 100)) : 0;
      const isActive = key === activeDisease ? 'is-active-disease' : '';

      return `
        <div class="map-disease-card ${isActive}">
          <div class="map-disease-top">
            <span class="map-disease-title">
              <i class="disease-dot" style="background:${config.color}"></i>
              ${escapeHtml(config.label)}
            </span>
            <span class="map-disease-cases">${formatNumber(metrics.cases)} casos</span>
          </div>
          <div class="disease-bar-track">
            <div class="disease-bar-fill" style="width:${sharePct}%; background:${config.color}"></div>
          </div>
          <div class="map-disease-metrics">
            <span>Óbitos: <strong>${formatNumber(metrics.deaths)}</strong></span>
            <span>Recuperados: <strong>${formatNumber(metrics.recovered)}</strong></span>
            <span>Letalidade: <strong>${lethality}%</strong></span>
          </div>
        </div>
      `;
    }).join('');
  }

  renderBrazilMap();
}

function applyMapZoom(regionKey) {
  const viewport = $('#brazil-map-viewport');
  const mapSvg = $('#brazil-map');
  if (!viewport || !mapSvg) return;

  if (regionKey === 'BR') {
    viewport.style.transform = 'translate(0px, 0px) scale(1)';
    return;
  }

  const regionGroups = {
    AP: { ufs: ['AP'], scale: 3.1, autoSelect: 'AP' },
    DF: { ufs: ['DF', 'GO'], scale: 2.3, autoSelect: 'DF' },
    NE: { ufs: ['MA', 'PI', 'CE', 'RN', 'PB', 'PE', 'AL', 'SE', 'BA'], scale: 1.75, autoSelect: null },
    SE: { ufs: ['MG', 'ES', 'RJ', 'SP', 'PR', 'SC', 'RS'], scale: 1.75, autoSelect: null }
  };

  const target = regionGroups[regionKey];
  if (!target) {
    viewport.style.transform = 'translate(0px, 0px) scale(1)';
    return;
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  target.ufs.forEach((uf) => {
    const el = mapSvg.querySelector(`[data-uf="${uf}"]`);
    if (el && el.getBBox) {
      const b = el.getBBox();
      minX = Math.min(minX, b.x);
      minY = Math.min(minY, b.y);
      maxX = Math.max(maxX, b.x + b.width);
      maxY = Math.max(maxY, b.y + b.height);
    }
  });

  if (!Number.isFinite(minX)) return;

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const tx = 300 - cx * target.scale;
  const ty = 300 - cy * target.scale;

  viewport.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${target.scale})`;

  if (target.autoSelect) {
    renderMapDetail(target.autoSelect);
  }
}

async function buildOfficialIbgeMap() {
  const statesGroup = $('#brazil-map-states');
  const labelsGroup = $('#brazil-map-labels');
  if (!statesGroup || !labelsGroup || !window.topojson || !window.d3) return false;

  try {
    const res = await fetch(IBGE_TOPOJSON_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const topology = await res.json();
    const objectKey = Object.keys(topology.objects)[0];
    const geojson = topojson.feature(topology, topology.objects[objectKey]);

    const projection = d3.geoConicEqualArea()
      .center([0, -15])
      .rotate([54, 0])
      .parallels([-5, -25])
      .fitExtent([[24, 16], [576, 584]], geojson);

    const pathGenerator = d3.geoPath().projection(projection);

    statesGroup.innerHTML = '';
    labelsGroup.innerHTML = '';

    geojson.features.sort((a, b) => {
      const codeA = String(a.id || a.properties?.CD_UF || a.properties?.codigo_ibg || '');
      const codeB = String(b.id || b.properties?.CD_UF || b.properties?.codigo_ibg || '');
      if (codeA === '53') return 1;
      if (codeB === '53') return -1;
      return 0;
    });

    geojson.features.forEach((feature) => {
      const rawId = String(
        feature.id ||
        feature.properties?.CD_UF ||
        feature.properties?.codigo_ibg ||
        feature.properties?.SIGLA ||
        ''
      ).trim();

      const uf = IBGE_CODE_TO_UF[rawId] || rawId.toUpperCase();
      const meta = STATES_META.find(([code]) => code === uf);
      if (!meta) return;

      const [, stateName, regionName] = meta;
      const regClass = REGION_CLASS_BY_NAME[regionName] || 'reg-norte';

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', pathGenerator(feature));
      path.setAttribute('class', `state-shape ${regClass}`);
      path.dataset.uf = uf;
      path.setAttribute('tabindex', '0');
      path.setAttribute('role', 'button');
      path.setAttribute('aria-label', `${stateName} (${uf})`);
      statesGroup.appendChild(path);

      const [cx, cy] = pathGenerator.centroid(feature);
      if (Number.isFinite(cx) && Number.isFinite(cy)) {
        const [dx, dy] = LABEL_OFFSET[uf] || [0, 0];
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('data-label-uf', uf);
        text.setAttribute('x', (cx + dx).toFixed(1));
        text.setAttribute('y', (cy + dy).toFixed(1));
        if (uf === 'DF') text.setAttribute('class', 'label-df');
        text.textContent = uf;
        labelsGroup.appendChild(text);
      }
    });

    return true;
  } catch (err) {
    console.error('Erro ao carregar malha IBGE:', err);
    return false;
  }
}

async function initMapInteractions() {
  const mapSvg = $('#brazil-map');
  if (!mapSvg) return;

  mapSvg.classList.add('mode-trend');
  await buildOfficialIbgeMap();

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      mapMode = btn.dataset.mapMode;
      mapSvg.classList.toggle('mode-trend', mapMode === 'trend');
      mapSvg.classList.toggle('mode-region', mapMode === 'region');
      $('#legend-trend')?.classList.toggle('hidden', mapMode !== 'trend');
      $('#legend-region')?.classList.toggle('hidden', mapMode !== 'region');
      renderBrazilMap();
    });
  });

  document.querySelectorAll('.zoom-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.zoom-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      applyMapZoom(tab.dataset.zoomRegion || 'BR');
    });
  });

  mapSvg.addEventListener('mouseover', (event) => {
    const shape = event.target.closest('.state-shape');
    if (shape?.dataset.uf) renderMapDetail(shape.dataset.uf);
  });

  mapSvg.addEventListener('focusin', (event) => {
    const shape = event.target.closest('.state-shape');
    if (shape?.dataset.uf) renderMapDetail(shape.dataset.uf);
  });

  mapSvg.addEventListener('click', (event) => {
    const shape = event.target.closest('.state-shape');
    const uf = shape?.dataset.uf;
    if (!uf) return;

    renderMapDetail(uf);
    const stateAEl = $('#state-a-select');
    const stateBEl = $('#state-b-select');
    if (!stateAEl || !stateBEl) return;

    if (nextClickTarget === 'stateA') {
      if (stateBEl.value === uf) return;
      stateAEl.value = uf;
      nextClickTarget = 'stateB';
    } else {
      if (stateAEl.value === uf) return;
      stateBEl.value = uf;
      nextClickTarget = 'stateA';
    }
    renderDashboard();
  });

  mapSvg.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const shape = event.target.closest('.state-shape');
    if (shape) {
      event.preventDefault();
      shape.click();
    }
  });

  renderBrazilMap();
}
