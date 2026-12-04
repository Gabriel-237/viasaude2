const fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const place = (uf) => (uf === 'BR' ? 'Brasil' : uf);

export default function HistoryItem({ row, onOpen, onDelete }) {
  const disease = window.VigiaBridge?.diseaseLabel(row.disease) ?? row.disease;
  const date = row.created_at ? new Date(row.created_at).toLocaleDateString('pt-BR') : '';
  const cases = row.total_cases ? ` · ${fmt.format(Number(row.total_cases))} casos` : '';

  return (
    <div
      className="history-item"
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div>
        <strong>
          {disease} · {place(row.state_a)} × {place(row.state_b)}
          {row.period ? ` · ${row.period}` : ''}
        </strong>
        <small>{date}{cases}</small>
      </div>
      <button
        className="delete-button"
        type="button"
        aria-label="Excluir análise"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        ×
      </button>
    </div>
  );
}
