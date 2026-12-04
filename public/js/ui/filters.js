/* Seletores de período e de UFs. */

function populateYearSelects() {
  const startSel = $('#year-start-select');
  const endSel = $('#year-end-select');
  if (!startSel || !endSel) return;

  let optionsHtml = '';
  for (let y = MAX_YEAR; y >= MIN_YEAR; y -= 1) {
    optionsHtml += `<option value="${y}">${y}</option>`;
  }
  startSel.innerHTML = optionsHtml;
  endSel.innerHTML = optionsHtml;
  startSel.value = '2020';
  endSel.value = '2026';
}

function getSelectedPeriod() {
  let start = Number($('#year-start-select')?.value || MAX_YEAR);
  let end = Number($('#year-end-select')?.value || MAX_YEAR);
  if (start > end) {
    [start, end] = [end, start];
    if ($('#year-start-select')) $('#year-start-select').value = String(start);
    if ($('#year-end-select')) $('#year-end-select').value = String(end);
  }
  const label = start === end ? `${start}` : `${start} – ${end}`;
  return { start, end, label, span: end - start + 1 };
}

function populateStates() {
  const stateA = $('#state-a-select');
  const stateB = $('#state-b-select');
  if (!stateA || !stateB) return;

  const nationalOption = `<option value="BR">🇧🇷 Brasil (Todo o país)</option>`;
  const stateOptions = STATES_META.map(([uf, name]) => `<option value="${uf}">${name} (${uf})</option>`).join('');

  stateA.innerHTML = nationalOption + stateOptions;
  stateB.innerHTML = nationalOption + stateOptions;
  stateA.value = 'BR';
  stateB.value = 'SP';
}
