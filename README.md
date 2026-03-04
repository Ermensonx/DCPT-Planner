# 📚 DCPT Study Planner

Um aplicativo web completo para planejamento e acompanhamento de estudos para certificações de segurança (DCPT e similares). Desenvolvido com React + Vite no frontend e Node.js + Express no backend.

![Dashboard Preview](/home/junin/.gemini/antigravity/brain/10e9af5e-fe00-4fab-955f-7df3749c74b0/dashboard_view_1767247293206.png)

---

## 📋 Índice

1. [Visão Geral](#-visão-geral)
2. [Arquitetura](#-arquitetura)
3. [Estrutura de Pastas](#-estrutura-de-pastas)
4. [Tecnologias Utilizadas](#-tecnologias-utilizadas)
5. [Instalação](#-instalação)
6. [Funcionalidades](#-funcionalidades)
7. [Design System](#-design-system)
8. [API Endpoints](#-api-endpoints)
9. [Personalização](#-personalização)
10. [Deploy](#-deploy)

---

## 🎯 Visão Geral

O DCPT Study Planner é uma aplicação full-stack que oferece:

- **Cronograma de Estudos** - Planejamento semanal detalhado com checklist por horário
- **Kanban Board** - Gerenciamento de tarefas com drag & drop
- **Pomodoro Timer** - Timer com notificações e estatísticas
- **Calendário** - Visualização mensal dos compromissos
- **Frases Motivacionais** - Sistema de citações com diversas categorias

---

## 🏗 Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENTE                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                    React + Vite                      │    │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐   │    │
│  │  │Dashboard│ │Schedule │ │ Kanban  │ │Pomodoro │   │    │
│  │  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘   │    │
│  │       └───────────┴───────────┴───────────┘         │    │
│  │                        │                             │    │
│  │              ┌─────────▼─────────┐                  │    │
│  │              │   AppContext      │                  │    │
│  │              │ (Estado Global)   │                  │    │
│  │              └─────────┬─────────┘                  │    │
│  └────────────────────────┼────────────────────────────┘    │
│                           │                                  │
└───────────────────────────┼──────────────────────────────────┘
                            │ HTTP (fetch)
                            ▼
┌───────────────────────────────────────────────────────────────┐
│                         SERVIDOR                               │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                  Express.js (Node)                       │  │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐           │  │
│  │  │ /tasks │ │/schedule│ │/quotes │ │/pomodoro│          │  │
│  │  └───┬────┘ └───┬────┘ └───┬────┘ └───┬────┘           │  │
│  │      └──────────┴──────────┴──────────┘                 │  │
│  │                      │                                   │  │
│  │            ┌─────────▼─────────┐                        │  │
│  │            │   JSON Files      │                        │  │
│  │            │ (Persistência)    │                        │  │
│  │            └───────────────────┘                        │  │
│  └─────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────┘
```

### Fluxo de Dados

1. **Cliente** faz requisições HTTP para o servidor
2. **AppContext** gerencia estado global e cache
3. **Servidor Express** processa as rotas
4. **Arquivos JSON** armazenam os dados persistentemente

---

## 📁 Estrutura de Pastas

```
dcpt-study-planner/
├── package.json              # Scripts raiz (dev, start)
├── client/                   # Frontend React
│   ├── index.html            # HTML principal
│   ├── package.json          # Dependências frontend
│   ├── vite.config.js        # Configuração Vite
│   └── src/
│       ├── main.jsx          # Entry point React
│       ├── App.jsx           # Componente principal + Context
│       ├── index.css         # Design system completo
│       ├── components/       # Componentes reutilizáveis
│       │   ├── Layout/
│       │   │   ├── Header.jsx
│       │   │   └── Sidebar.jsx
│       │   ├── Quotes/
│       │   │   └── DailyQuote.jsx
│       │   └── Pomodoro/
│       │       └── TaskSelector.jsx
│       └── pages/            # Páginas da aplicação
│           ├── Dashboard.jsx
│           ├── Schedule.jsx
│           ├── Kanban.jsx
│           ├── Calendar.jsx
│           ├── Pomodoro.jsx
│           └── Notes.jsx
│
└── server/                   # Backend Node.js
    ├── package.json          # Dependências backend
    └── src/
        ├── index.js          # Entry point Express
        ├── routes/           # Rotas da API
        │   ├── tasks.js
        │   ├── schedule.js
        │   ├── quotes.js
        │   ├── pomodoro.js
        │   └── notes.js
        └── data/             # Arquivos de dados
            ├── tasks.json
            ├── schedule.json
            ├── quotes.json
            ├── pomodoro.json
            └── notes.json
```

---

## 🛠 Tecnologias Utilizadas

### Frontend
| Tecnologia | Versão | Uso |
|------------|--------|-----|
| React | 18.x | Framework UI |
| Vite | 5.x | Build tool |
| React Router DOM | 6.x | Roteamento SPA |
| CSS Vanilla | - | Estilização (Design System próprio) |

### Backend
| Tecnologia | Versão | Uso |
|------------|--------|-----|
| Node.js | 18+ | Runtime |
| Express | 4.x | Framework HTTP |
| CORS | - | Cross-Origin |
| UUID | - | Geração de IDs |

### Desenvolvimento
| Ferramenta | Uso |
|------------|-----|
| npm | Gerenciador de pacotes |
| concurrently | Rodar client + server juntos |
| nodemon | Hot reload do servidor |

---

## 🚀 Instalação

### Pré-requisitos
- Node.js 18+
- npm 9+

### Passos

```bash
# 1. Clone o repositório
git clone <seu-repo>
cd dcpt-study-planner

# 2. Instale dependências raiz
npm install

# 3. Instale dependências do client
cd client && npm install && cd ..

# 4. Instale dependências do server
cd server && npm install && cd ..

# 5. Inicie a aplicação (client + server)
npm run dev
```

A aplicação estará disponível em:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

---

## ⚡ Funcionalidades

### 1. Dashboard
- Visão geral das estatísticas
- Agenda do dia atual
- Frase motivacional flutuante
- Ações rápidas

### 2. Cronograma (Schedule)
- **Seletor de semanas** (1-5 + Final)
- **Checklist por horário** - Clique para marcar como concluído
- **Progresso visual** - Barra por dia
- **Modo edição** - Edite/adicione horários
- **Checklist Mental DCPT** - Template para dia da prova
- **Template de Relatório** - Estrutura do pentest report

### 3. Kanban Board
- **4 colunas**: Backlog → Em Progresso → Revisão → Concluído
- **Drag & Drop** nativo (HTML5)
- **Filtro por semana**
- **Seletor de dia** - Visualize tarefas de um dia específico
- **Botão "Iniciar Dia"** - Move tarefas do dia para Em Progresso
- **Destaque visual** para tarefas do dia atual

### 4. Calendário
- Visualização mensal
- Navegação entre meses
- Eventos coloridos por tipo
- Legenda de cores

### 5. Pomodoro Timer
- Timer circular animado
- Modos: Trabalho (25min), Pausa Curta (5min), Pausa Longa (15min)
- Configurações personalizáveis
- Notificações do navegador
- Estatísticas de sessões

### 6. Sistema de Frases
- **70+ frases** em português
- **Categorias**: Bíblica, Filosofia, Hacking, Fitness, Motivação
- **Autores**: Clóvis de Barros, Sócrates, versículos bíblicos, etc.
- **Animação flutuante** no header
- **Auto-hide** após 5 segundos

---

## 🎨 Design System

### Cores (CSS Variables)

```css
:root {
  /* Background */
  --bg-primary: #0a0a0a;
  --bg-secondary: #111111;
  
  /* Gold Accent */
  --gold-500: #FFD700;
  --gold-600: #FFC000;
  
  /* Grays */
  --gray-900: #1a1a1a;
  --gray-800: #262626;
  --gray-500: #6b7280;
  --gray-300: #d1d5db;
  
  /* Status */
  --success: #4CAF50;
  --warning: #FF9800;
  --error: #F44336;
  --info: #2196F3;
  
  /* Lab Types */
  --lab-easy: #4CAF50;
  --lab-medium: #FF9800;
  --lab-hard: #F44336;
  --lab-rest: #9E9E9E;
}
```

### Componentes CSS

| Classe | Uso |
|--------|-----|
| `.btn` | Botão base |
| `.btn-primary` | Botão dourado |
| `.btn-secondary` | Botão outline |
| `.card` | Container com sombra |
| `.week-card` | Card de semana |
| `.kanban-card` | Card de tarefa |
| `.input` | Input/Select/Textarea |
| `.modal-overlay` | Overlay de modal |

### Animações

```css
@keyframes fadeIn { ... }
@keyframes slideUp { ... }
@keyframes float { ... }
@keyframes pulse { ... }
```

---

## 🔌 API Endpoints

### Tasks (`/api/tasks`)
```
GET    /api/tasks          # Listar todas
GET    /api/tasks/:id      # Buscar por ID
POST   /api/tasks          # Criar nova
PUT    /api/tasks/:id      # Atualizar
DELETE /api/tasks/:id      # Deletar
PATCH  /api/tasks/:id/status  # Atualizar status
```

### Schedule (`/api/schedule`)
```
GET    /api/schedule       # Cronograma completo
GET    /api/schedule/week/:id  # Semana específica
GET    /api/schedule/today     # Dia atual
POST   /api/schedule/progress  # Atualizar progresso
```

### Quotes (`/api/quotes`)
```
GET    /api/quotes/random  # Frase aleatória
GET    /api/quotes/daily   # Frase do dia
GET    /api/quotes         # Todas as frases
```

### Pomodoro (`/api/pomodoro`)
```
GET    /api/pomodoro/stats # Estatísticas
POST   /api/pomodoro/session  # Registrar sessão
GET    /api/pomodoro/settings # Configurações
PUT    /api/pomodoro/settings # Atualizar config
```

---

## 🔧 Personalização

### Alterar Cronograma

Edite `server/src/data/schedule.json`:

```json
{
  "weeks": [
    {
      "id": 1,
      "title": "Sua Semana",
      "dateRange": "01-07 Jan",
      "days": [
        {
          "dayOfWeek": "Segunda",
          "date": "01/01",
          "schedule": [
            { "time": "09:00-12:00", "activity": "Sua atividade", "icon": "📚" }
          ]
        }
      ]
    }
  ]
}
```

### Adicionar Novas Frases

Edite `server/src/data/quotes.json`:

```json
{
  "quotes": [
    {
      "id": 71,
      "text": "Sua frase aqui",
      "author": "Autor",
      "category": "filosofia",
      "context": "Contexto"
    }
  ]
}
```

### Alterar Cores

Edite `client/src/index.css` na seção `:root { }`.

---

## 🌐 Deploy

### Opção 1: Render.com (Gratuito)

1. Crie conta em render.com
2. Conecte seu repositório GitHub
3. Crie Web Service para o backend (`server/`)
4. Crie Static Site para o frontend (`client/`)

### Opção 2: Railway

```bash
# Backend
railway init
railway up

# Frontend (Vercel/Netlify)
# Aponte para a pasta client/
```

### Opção 3: VPS

```bash
# Build do frontend
cd client && npm run build

# Copie dist/ para o servidor
# Configure nginx para servir os arquivos estáticos
# Rode o backend com PM2
pm2 start server/src/index.js --name dcpt-api
```

---

## 📄 Licença

MIT License - Sinta-se à vontade para usar e modificar!

---

## 🤝 Contribuição

1. Fork o repositório
2. Crie uma branch (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Add nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

---

## 📞 Suporte

Para dúvidas ou sugestões, abra uma issue no repositório.

---

**Desenvolvido com 💛 para a comunidade de estudos em segurança**
