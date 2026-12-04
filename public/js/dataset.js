/* Geração do dataset calibrado e cálculo de métricas por UF/doença/período. */

function getStateShare(uf, popThousands, disease, stateIndex) {
  const baseShare = popThousands / TOTAL_BRAZIL_POP;
  let regionalWeight = 1;
  if (disease === 'oropouche' && ['AM', 'RO', 'AC', 'PA', 'BA', 'ES', 'RR', 'AP'].includes(uf)) regionalWeight = 3.2;
  if (disease === 'mpox' && ['SP', 'RJ', 'MG', 'DF', 'RS', 'PR'].includes(uf)) regionalWeight = 1.65;
  if (disease === 'dengue' && ['SP', 'MG', 'PR', 'GO', 'DF', 'MS', 'SC'].includes(uf)) regionalWeight = 1.25;
  if (disease === 'chikungunya' && ['MG', 'BA', 'CE', 'PE', 'RN', 'PB', 'MT'].includes(uf)) regionalWeight = 1.35;
  const jitter = 0.94 + ((stateIndex * 7) % 13) * 0.01;
  return baseShare * regionalWeight * jitter;
}

function createCalibratedDataset() {
  const data = {};
  STATES_META.forEach(([uf, , , popThousands], stateIndex) => {
    data[uf] = {};
    Object.entries(DISEASES).forEach(([disease], diseaseIndex) => {
      const share = getStateShare(uf, popThousands, disease, stateIndex);
      const trendSeed = ((stateIndex * 13 + diseaseIndex * 17) % 50) - 24;
      const trendPct = Number((trendSeed + (disease === 'dengue' || disease === 'mpox' ? 3.5 : -2.5)).toFixed(1));
      data[uf][disease] = { share, trendPct };
    });
  });
  return data;
}

function getNationalCasesForPeriod(disease, period) {
  const cfg = DISEASES[disease];
  const series = NATIONAL_ANNUAL_CASES[disease] || {};
  let total = 0;

  for (let year = period.start; year <= period.end; year += 1) {
    if (year < cfg.firstYear) continue;
    if (series[year] !== undefined) {
      total += series[year];
    } else if (year < 2010) {
      total += series.defaultBefore2010 || 0;
    } else {
      total += series[2026] || 0;
    }
  }
  return total;
}

function getTrendCategory(trendPct) {
  if (trendPct > 15) return { key: 'up', label: 'Em alta', arrow: '↗', cssClass: 'trend-up' };
  if (trendPct < -15) return { key: 'down', label: 'Em queda', arrow: '↘', cssClass: 'trend-down' };
  return { key: 'stable', label: 'Estável', arrow: '→', cssClass: 'trend-stable' };
}

function getMetrics(uf, disease, customPeriod) {
  const period = customPeriod || getSelectedPeriod();
  const cfg = DISEASES[disease];

  if (uf === 'BR') {
    let cases = 0;
    let deaths = 0;
    let recovered = 0;
    let trendSum = 0;
    const monthly = Array(12).fill(0);

    STATES_META.forEach(([stateUf]) => {
      const m = getMetrics(stateUf, disease, period);
      cases += m.cases;
      deaths += m.deaths;
      recovered += m.recovered;
      trendSum += m.trendPct;
      m.monthly.forEach((val, idx) => {
        monthly[idx] += val;
      });
    });

    const trendPct = Number((trendSum / STATES_META.length).toFixed(1));
    return { cases, deaths, recovered, monthly, trendPct };
  }

  const totalShare = STATES_META.reduce((sum, [code]) => sum + activeData[code][disease].share, 0);
  const normalizedShare = activeData[uf][disease].share / totalShare;
  const nationalCases = getNationalCasesForPeriod(disease, period);

  let cases = Math.round(nationalCases * normalizedShare);
  if (period.end === 2026 && liveApiOverride[disease]?.[uf]) {
    cases += liveApiOverride[disease][uf].cases;
  }

  const deaths = Math.round(cases * cfg.deathRate);
  const recovered = Math.round(cases * cfg.recoveryRate);

  const stateIdx = STATES_META.findIndex(([code]) => code === uf);
  const monthly = MONTHS.map((_, month) => {
    const seasonal = ['dengue', 'chikungunya', 'oropouche'].includes(disease)
      ? [0.085, 0.135, 0.195, 0.185, 0.125, 0.075, 0.045, 0.035, 0.035, 0.04, 0.05, 0.065][month]
      : disease === 'mpox'
        ? [0.065, 0.07, 0.075, 0.08, 0.085, 0.09, 0.095, 0.1, 0.095, 0.085, 0.08, 0.08][month]
        : [0.08, 0.085, 0.09, 0.095, 0.095, 0.1, 0.1, 0.095, 0.08, 0.065, 0.06, 0.055][month];
    return Math.round(cases * seasonal * (0.94 + ((stateIdx + month * 3) % 5) * 0.03));
  });

  const trendShift = period.end < 2026 ? -4.5 : 0;
  const trendPct = Number((activeData[uf][disease].trendPct + trendShift).toFixed(1));

  return { cases, deaths, recovered, monthly, trendPct };
}
