import { z } from 'zod';

const UFS = [
  'BR', 'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
  'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];
const DISEASES = ['dengue', 'mpox', 'chikungunya', 'oropouche', 'covid', 'srag'];

const count = z.number().finite().min(0).max(1e12);
const pct = z.number().finite().min(-1e6).max(1e6).nullable();
const text = (max) => z.string().trim().min(1).max(max);

const location = z.object({
  sigla: text(40),
  casos: count,
  obitos: count,
  recuperados: count.optional(),
  tendencia_pct: pct
});

const fullAnalysis = z.object({
  disease_label: text(80),
  label_a: text(40),
  label_b: text(40),
  is_national: z.boolean(),
  consolidado: z.object({
    casos: count,
    recuperados: count,
    obitos: count,
    letalidade: text(20)
  }),
  localidade_a: location,
  localidade_b: location,
  comparativo_agravos: z.array(z.object({
    disease: text(80),
    cases_a: count,
    cases_b: count,
    variation_pct: pct
  })).max(20)
});

// Schemas descartam qualquer campo desconhecido (strip) — o cliente nunca
// escolhe colunas como id ou created_at.
export const historyCreateSchema = z.object({
  disease: z.enum(DISEASES),
  state_a: z.enum(UFS),
  state_b: z.enum(UFS),
  period: z.string().trim().max(20).regex(/^[0-9\s–-]+$/),
  total_cases: count,
  analysis_summary: z.string().trim().max(2000),
  full_analysis: fullAnalysis
}).refine((v) => v.state_a !== v.state_b, {
  message: 'Selecione duas localidades diferentes.',
  path: ['state_b']
});

export const idSchema = z.string().regex(/^\d{1,15}$/);
