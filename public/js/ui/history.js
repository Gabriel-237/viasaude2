/* Ponte entre o dashboard (JS clássico) e o componente React do histórico.
   O React renderiza a lista; este arquivo expõe só o que ele precisa. */

function openHistoryRecord(record) {
  if (DISEASES[record.disease] && $('#disease-select')) $('#disease-select').value = record.disease;
  if ($('#state-a-select')) $('#state-a-select').value = record.state_a;
  if ($('#state-b-select')) $('#state-b-select').value = record.state_b;

  if (record.period) {
    const parts = String(record.period).split('–').map((s) => s.trim());
    if ($('#year-start-select') && parts[0]) $('#year-start-select').value = parts[0];
    if ($('#year-end-select')) $('#year-end-select').value = parts[1] || parts[0];
  }

  renderDashboard();
  showAnalysisModal(record);
}

window.VigiaBridge = {
  diseaseLabel: (key) => DISEASES[key]?.label || key,
  openRecord: openHistoryRecord,
  toast: (message, isError) => showToast(message, isError)
};
