import { useCallback, useEffect, useState } from 'react';
import { fetchHistory, deleteHistoryItem } from '../api.js';
import HistoryItem from './HistoryItem.jsx';

export default function HistoryPanel() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async (signal) => {
    try {
      const data = await fetchHistory(signal);
      setRows(Array.isArray(data) ? data : []);
      setError('');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Não foi possível carregar o histórico.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal);

    // O dashboard legado dispara este evento depois de salvar uma análise.
    const onRefresh = () => refresh();
    window.addEventListener('history:refresh', onRefresh);
    return () => {
      controller.abort();
      window.removeEventListener('history:refresh', onRefresh);
    };
  }, [refresh]);

  const handleDelete = useCallback(async (id) => {
    try {
      await deleteHistoryItem(id);
      window.VigiaBridge?.toast('Análise removida.');
      await refresh();
    } catch (err) {
      setError(err.message || 'Não foi possível excluir este item.');
    }
  }, [refresh]);

  return (
    <>
      <div className="chart-heading">
        <div>
          <p className="eyebrow">RECORTES SALVOS</p>
          <h2>Histórico</h2>
        </div>
        <span className="history-count" id="history-count">{rows.length}</span>
      </div>

      <div className="history-list" id="history-list">
        {error && <p className="history-empty" role="alert">{error}</p>}
        {loading && !error && <p className="history-empty">Carregando histórico…</p>}
        {!loading && !error && rows.length === 0 && (
          <p className="history-empty">Nenhuma análise salva ainda.</p>
        )}
        {rows.map((row) => (
          <HistoryItem
            key={row.id}
            row={row}
            onOpen={() => window.VigiaBridge?.openRecord(row)}
            onDelete={() => handleDelete(row.id)}
          />
        ))}
      </div>
    </>
  );
}
