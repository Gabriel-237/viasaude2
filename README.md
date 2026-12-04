# VigiaSaúde Brasil — Dashboard Epidemiológica

Dashboard para comparar Dengue, COVID-19, SRAG, Mpox, Chikungunya e Oropouche entre UFs.

## Arquitetura

```text
Navegador ──► React (histórico) + JS clássico (mapa, gráficos)
    │
    └─ fetch /api/history ──► Node/Express ──► Supabase (service_role)
                               (validação, rate limit, CORS, helmet)
```

- **React + Vite** (`src/`): painel de Histórico (listar, abrir e excluir análises).
- **Node + Express** (`server/`): única camada que fala com o banco. A chave privada fica no `.env` do servidor.
- **JS clássico** (`public/js`, `public/css`): mapa SVG, gráficos em Canvas e KPIs, mantidos como estavam. O botão "Salvar análise" agora chama a API Node.

## Segurança aplicada

- Credenciais do banco **somente** em `.env` (ignorado pelo Git); nenhuma chave no front-end.
- Validação estrita de entrada com Zod (enums de doença/UF, tipos, tamanhos); campos desconhecidos são descartados.
- Consultas via PostgREST/supabase-js (parametrizadas, sem concatenar SQL); `id` validado como inteiro.
- `helmet` com CSP restritiva, CORS por lista de origens, bloqueio de escrita cross-origin.
- Rate limit (120 req/min geral; 20 gravações/min por IP) e corpo JSON limitado a 20 kB.
- Erros internos são logados sem dados sensíveis e respondidos de forma genérica.
- React escapa todo conteúdo por padrão (sem `innerHTML` no histórico).

## Como rodar

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
# edite .env: SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY
npm run dev               # abre http://localhost:5173
```

Produção local: `npm run build && npm start` → http://localhost:3000 (a API serve o `dist/`).

## Banco de dados

1. No **SQL Editor** do Supabase, execute `supabase/migration.sql`.
   Ele alinha as colunas e **remove o acesso público (anon)** à tabela.
2. Em **Project Settings → API**, copie a **service_role / secret key** para `SUPABASE_SERVICE_ROLE_KEY` no `.env`.

> A chave `anon` que estava em `js/config.js` já esteve no código. Depois da migração ela não dá mais acesso à tabela.
> Se o repositório for público, considere também gerar novas chaves no painel.

## Limitação conhecida

Não há login de usuários: qualquer visitante do site pode salvar/excluir análises pela API
(limitado por rate limit e validação). Para isolar dados por pessoa, adicione Supabase Auth
e uma coluna `user_id`.

## Deploy

Como agora existe servidor Node, a hospedagem precisa suportar Node (Render, Railway, Fly.io…):
build `npm install && npm run build`, start `npm start`, e configure as variáveis do `.env`
no painel da plataforma (com `TRUST_PROXY=1`). Hospedagem puramente estática (como antes) não serve mais.

## Fontes de dados

Os endpoints do Ministério da Saúde são consultados pelo navegador; quando indisponíveis, o app usa dados
demonstrativos sintéticos (`public/js/data/`), que **não representam estatística oficial**.
