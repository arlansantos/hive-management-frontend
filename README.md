
# Hive Management Frontend 🐝

Frontend da plataforma **Colmeia Digital**, responsável por fornecer ao apicultor uma interface
web moderna, responsiva e intuitiva para visualização, análise e gestão das colmeias monitoradas.

Este repositório representa a **camada de apresentação** do sistema, consumindo a API REST
do backend e traduzindo dados técnicos em uma experiência visual clara e eficiente.

---

## 📌 Visão Geral

A interface foi projetada como uma **Single Page Application (SPA)**, priorizando usabilidade,
desempenho e clareza visual. O frontend atua como o ponto central de interação do usuário com o
sistema, permitindo desde a autenticação até a análise histórica de dados telemétricos.

Entre seus principais objetivos estão:

- Facilitar o monitoramento remoto das colmeias
- Centralizar alertas e estados críticos
- Disponibilizar gráficos históricos interativos
- Apoiar a gestão de apiários, colmeias, manejos e colheitas
- Garantir uma experiência fluida e segura

---

## 🌐 Plataforma Online

A interface de gerenciamento está disponível publicamente no seguinte endereço:

👉 [Colmeia Digital](https://www.colmeiadigital.site/)

---

## 🧰 Tecnologias Utilizadas

- React.js
- TypeScript
- Vite
- React Router
- Axios
- Zustand (gerenciamento de estado)
- React Hook Form + Zod (formulários e validação)
- TailwindCSS
- shadcn/ui
- Recharts (gráficos)
- Day.js (datas e fuso horário PT-BR)

---

## 🧱 Arquitetura do Frontend

O frontend segue uma arquitetura modular baseada em componentes reutilizáveis:

- **Pages** → Telas principais da aplicação
- **Components** → Componentes reutilizáveis de UI
- **Services** → Comunicação com a API (Axios)
- **Stores** → Estado global (Zustand)
- **Hooks** → Lógica compartilhada
- **Schemas** → Validações com Zod

Essa organização facilita a manutenção, escalabilidade e consistência da aplicação.

---

## 🔐 Autenticação e Segurança

A autenticação é baseada em **JWT**, integrada de forma transparente ao frontend:

- Tokens anexados automaticamente via **Axios Interceptors**
- Renovação automática de token (refresh token)
- Logout automático em caso de falha de autenticação
- Rotas protegidas com controle de acesso

Os dados sensíveis permanecem apenas em memória, evitando exposição indevida no navegador.

---

## 📡 Comunicação com o Backend

- Consumo de API REST via Axios
- Interceptadores para:
  - Inclusão automática do token JWT
  - Tratamento centralizado de erros
  - Renovação automática de sessão

A URL da API é configurada via **variáveis de ambiente**, permitindo múltiplos ambientes
(desenvolvimento e produção).

---

## 📊 Funcionalidades Principais

### 🔑 Autenticação
- Cadastro de usuários
- Login seguro
- Perfil do usuário autenticado

### 📈 Dashboard
- Visão geral do sistema
- Alertas por severidade
- Status de conectividade das colmeias
- Indicadores de produtividade (mel e cera)
- Métricas administrativas

### 🐝 Apiários e Colmeias
- CRUD completo de apiários
- Gerenciamento de colmeias
- Associação de colmeias a apiários
- Cópia do ID único da colmeia para configuração do hardware IoT

### 📊 Dados e Gráficos
- Visualização das últimas leituras
- Gráficos históricos interativos
- Filtros por intervalo de tempo
- Exportação de dados em CSV

### 🛠️ Manejos e 🍯 Colheitas
- Registro e histórico de manejos
- Registro de colheitas
- Organização administrativa da produção

### ⚠️ Alertas
- Listagem e histórico de alertas
- Gerenciamento do ciclo de vida dos incidentes
- Log de auditoria para análises futuras

---

## 📄 Paginação e Performance

- Paginação no lado do servidor (server-side)
- Parâmetros sincronizados com a URL
- Skeleton loaders durante carregamento
- Feedback visual para ações do usuário
- Confirmações para ações destrutivas

Essas estratégias garantem desempenho elevado mesmo com grandes volumes de dados.

---

## 🚀 Executando o Frontend Localmente

### Pré-requisitos

- Node.js 18+
- NPM ou Yarn

### Instalação

```bash
npm install
```

### Variáveis de Ambiente

Crie um arquivo `.env`:

```env
VITE_API_URL=http://localhost:3000
```

### Executar em desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em:
👉 http://localhost:8080

---

## 🌐 Infraestrutura e Deploy

### Hospedagem

O frontend é hospedado como **conteúdo estático** na plataforma **Vercel**, utilizando:

- CDN global
- Deploy instantâneo
- Alta disponibilidade

### CI/CD

- Integração automática com GitHub
- Build acionado a cada push na branch principal
- Injeção automática da URL da API de produção
- Deploy sem downtime

### Domínios e Segurança

- Domínio registrado na Hostinger
- DNS e segurança gerenciados pela Cloudflare
- SSL automático (HTTPS)
- Proxy reverso para API

---

## 🎓 Contexto Acadêmico

Este frontend integra um sistema de IoT desenvolvido como parte de um
**Trabalho de Conclusão de Curso em Engenharia de Computação**, com foco em
usabilidade, desempenho, escalabilidade e visualização eficiente de dados
para a apicultura racional.
