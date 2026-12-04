import 'dotenv/config';

function required(name) {
  const value = (process.env[name] || '').trim();
  if (!value) {
    // Mostra só o NOME da variável, nunca valores.
    console.error(`Variável de ambiente obrigatória ausente: ${name}. Copie .env.example para .env e preencha.`);
    process.exit(1);
  }
  return value;
}

const supabaseUrl = required('SUPABASE_URL');
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(supabaseUrl)) {
  console.error('SUPABASE_URL inválida. Esperado: https://SEU-PROJETO.supabase.co');
  process.exit(1);
}

export const config = Object.freeze({
  port: Number(process.env.PORT) || 3000,
  isProd: process.env.NODE_ENV === 'production',
  supabaseUrl: supabaseUrl.replace(/\/$/, ''),
  supabaseKey: required('SUPABASE_SERVICE_ROLE_KEY'),
  table: process.env.SUPABASE_TABLE || 'comparacoes_favoritas',
  // Origens extras autorizadas (separadas por vírgula). Same-origin sempre é permitido.
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:3000')
    .split(',').map((s) => s.trim()).filter(Boolean),
  // Em hospedagem atrás de proxy (Render, Railway, Heroku…) use TRUST_PROXY=1
  trustProxy: Number(process.env.TRUST_PROXY) || 0
});
