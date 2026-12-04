import { Router } from 'express';
import { supabase } from '../db.js';
import { config } from '../config.js';
import { historyCreateSchema, idSchema } from '../validation.js';

const router = Router();

const COLUMNS = [
  'id', 'doenca', 'localidade_a', 'localidade_b', 'periodo', 'total_casos',
  'resumo_analise', 'analise_completa', 'criado_em'
].join(',');

const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n));
const round2 = (n) => Math.round(n * 100) / 100;

// Formato da API (inglês, usado pelo front) -> colunas do banco (português)
function toDb(p) {
  const a = p.full_analysis.localidade_a.casos;
  const b = p.full_analysis.localidade_b.casos;
  const { casos, recuperados, obitos } = p.full_analysis.consolidado;
  return {
    doenca: p.disease,
    localidade_a: p.state_a,
    localidade_b: p.state_b,
    periodo: p.period,
    casos_localidade_a: Math.round(a),
    casos_localidade_b: Math.round(b),
    total_casos: Math.round(p.total_cases),
    total_recuperados: Math.round(recuperados),
    total_obitos: Math.round(obitos),
    diferenca_percentual: a > 0 ? round2(clamp(((b - a) / a) * 100, 9999.99)) : null,
    taxa_letalidade: casos > 0 ? round2(clamp((obitos / casos) * 100, 999.99)) : null,
    resumo_analise: p.analysis_summary,
    analise_completa: p.full_analysis
  };
}

// Colunas do banco -> formato que o front já entende
function fromDb(r) {
  return {
    id: r.id,
    disease: r.doenca,
    state_a: r.localidade_a,
    state_b: r.localidade_b,
    period: r.periodo,
    total_cases: r.total_casos,
    analysis_summary: r.resumo_analise,
    full_analysis: r.analise_completa,
    created_at: r.criado_em
  };
}

router.get('/', async (_req, res, next) => {
  try {
    const { data, error } = await supabase
      .from(config.table)
      .select(COLUMNS)
      .order('criado_em', { ascending: false })
      .limit(20);
    if (error) throw error;
    res.json(data.map(fromDb));
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = historyCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message === 'Selecione duas localidades diferentes.'
          ? 'Selecione duas localidades diferentes.'
          : 'Dados da análise inválidos.'
      });
    }
    const { data, error } = await supabase
      .from(config.table)
      .insert(toDb(parsed.data))
      .select(COLUMNS)
      .single();
    if (error) throw error;
    res.status(201).json(fromDb(data));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = idSchema.safeParse(req.params.id);
    if (!id.success) return res.status(400).json({ error: 'Identificador inválido.' });
    const { error } = await supabase.from(config.table).delete().eq('id', id.data);
    if (error) throw error;
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;