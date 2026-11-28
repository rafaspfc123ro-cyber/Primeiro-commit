# 💰 FinanControl Mobile — Controle de Gastos

Aplicativo moderno de controle financeiro pessoal com suporte a PWA/Mobile, integração com Apple Pay via Atalhos do iPhone e sincronização em tempo real.

---

## 📁 Estrutura do Projeto

O projeto é estruturado em um monorepo limpo, dividindo responsabilidades entre **Frontend** e **Backend**:

```text
controle-de-gastos/
├── backend/                  # Servidor API Node.js / Express
│   ├── database.sqlite       # Banco de dados local SQLite
│   ├── package.json          # Dependências do backend
│   ├── scripts/
│   │   └── test-webhook.js   # Bateria de testes automatizados da API
│   └── src/
│       ├── config/           # Configurações de ambiente (.env)
│       ├── controllers/      # Controladores de regras de negócio
│       │   ├── budget.controller.js
│       │   ├── category.controller.js
│       │   ├── network.controller.js
│       │   ├── transaction.controller.js
│       │   ├── wallet.controller.js
│       │   └── webhook.controller.js
│       ├── db/               # Conexão e seeds do SQLite (node:sqlite)
│       │   ├── connection.js
│       │   └── seed.js
│       ├── middlewares/      # Middlewares (autenticação x-api-key)
│       ├── routes/           # Rotas modulares do Express (/api/*)
│       ├── utils/            # Utilitários (parse monetário, inferência de categorias, etc.)
│       ├── app.js            # Configuração do Express e CORS
│       └── server.js         # Ponto de entrada do servidor HTTP
│
├── frontend/                 # Aplicação SPA Vue 3 + TypeScript + Vite
│   ├── package.json          # Dependências do frontend
│   ├── vite.config.ts        # Configuração do Vite + Proxy para o Backend
│   ├── public/               # Ícones e manifest PWA
│   └── src/
│       ├── components/       # Componentes Vue organizados e modais
│       ├── composables/      # Estado reativo global (useTransactions)
│       ├── router/           # Vue Router
│       ├── views/            # Telas (HomeView, DashboardView, AboutView)
│       └── utils/            # Formatadores monetários e de datas
│
├── api/                      # Handler para Serverless Functions (Vercel)
├── package.json              # Orquestrador raiz (workspaces e scripts unificados)
├── vercel.json               # Configuração de deploy unificado na Vercel
└── .env                      # Variáveis de ambiente locais
```

---

## 🚀 Como Executar

### Desenvolvimento (Frontend + Backend simultâneos)
Na raiz do projeto, execute:

```bash
npm run dev
```

- **Frontend (Vite):** [http://localhost:5173](http://localhost:5173)
- **Backend (API):** [http://localhost:3001](http://localhost:3001)

### Scripts Individuais

- **Apenas Frontend:** `npm run dev:frontend`
- **Apenas Backend:** `npm run dev:backend`
- **Build de Produção:** `npm run build`
- **Testes da API / Webhook:** `npm run test:webhook`
