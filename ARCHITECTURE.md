# 🏗 Arquitetura DCPT Study Planner

Documentação técnica detalhada da arquitetura do sistema.

---

## 📐 Visão Arquitetural

### Padrão MVC Adaptado

```
┌─────────────────────────────────────────────────────────────────┐
│                          VIEW (React)                            │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Pages: Dashboard, Schedule, Kanban, Calendar, Pomodoro      ││
│  │ Components: Header, Sidebar, DailyQuote, TaskCard...        ││
│  └────────────────────────────┬────────────────────────────────┘│
└───────────────────────────────┼─────────────────────────────────┘
                                │ Context API
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CONTROLLER (AppContext)                     │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ • Estado global (tasks, schedule, quotes, pomodoroStats)    ││
│  │ • Funções de CRUD (addTask, updateTask, deleteTask)         ││
│  │ • Fetch inicial dos dados                                    ││
│  │ • Persistência localStorage (customizações do usuário)      ││
│  └────────────────────────────┬────────────────────────────────┘│
└───────────────────────────────┼─────────────────────────────────┘
                                │ HTTP Requests
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                       MODEL (Express API)                        │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Routes: /api/tasks, /api/schedule, /api/quotes...           ││
│  │ Data Layer: JSON files (tasks.json, schedule.json...)       ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Fluxo de Dados

### 1. Inicialização da Aplicação

```
1. Usuário acessa localhost:5173
2. React renderiza App.jsx
3. AppContext.Provider inicializa
4. useEffect dispara fetchs paralelos:
   ├── GET /api/quotes/random
   ├── GET /api/schedule
   ├── GET /api/pomodoro/stats
   └── GET /api/tasks
5. Estados são populados
6. Componentes filhos recebem dados via Context
```

### 2. Atualização de Dados (Exemplo: Mover Tarefa)

```
1. Usuário arrasta tarefa no Kanban
2. handleDrop() é chamado
3. updateTask() do Context é invocado
4. PUT /api/tasks/:id é enviado ao servidor
5. Servidor atualiza tasks.json
6. Estado local é atualizado
7. React re-renderiza componentes afetados
```

---

## 🎛 Context API (Estado Global)

### Estrutura do AppContext

```javascript
const AppContext = createContext()

function App() {
    // Estados Principais
    const [tasks, setTasks] = useState([])
    const [schedule, setSchedule] = useState(null)
    const [dailyQuote, setDailyQuote] = useState(null)
    const [pomodoroStats, setPomodoroStats] = useState({})
    const [currentPage, setCurrentPage] = useState('dashboard')
    const [currentWeek, setCurrentWeek] = useState({})
    
    // Funções Expostas
    const value = {
        // Estado
        tasks, schedule, dailyQuote, pomodoroStats, currentPage, currentWeek,
        
        // Setters
        setCurrentPage,
        
        // CRUD Tasks
        addTask: async (task) => { ... },
        updateTask: async (id, updates) => { ... },
        deleteTask: async (id) => { ... },
        
        // Quotes
        refreshQuote: async () => { ... },
        
        // Pomodoro
        logPomodoroSession: async (sessionData) => { ... }
    }
    
    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}
```

---

## 🛣 Roteamento

### Navegação SPA (Single Page Application)

```javascript
// Não usa React Router - Navegação via estado
const [currentPage, setCurrentPage] = useState('dashboard')

// Sidebar navega alterando estado
<button onClick={() => setCurrentPage('kanban')}>Kanban</button>

// App.jsx renderiza condicionalmente
{currentPage === 'dashboard' && <Dashboard />}
{currentPage === 'schedule' && <Schedule />}
{currentPage === 'kanban' && <Kanban />}
...
```

> **Nota**: Por ser SPA simples, não precisa de React Router. Para apps maiores, considere usar.

---

## 💾 Persistência de Dados

### Backend (Arquivos JSON)

```
server/src/data/
├── tasks.json      # Tarefas do Kanban
├── schedule.json   # Cronograma completo
├── quotes.json     # Frases motivacionais
├── pomodoro.json   # Sessões e configurações
└── notes.json      # Anotações do usuário
```

### Frontend (localStorage)

```javascript
// Salvos localmente no navegador:
localStorage.getItem('dcpt-completed-slots')    // Checklist do cronograma
localStorage.getItem('dcpt-custom-schedule')    // Edições no cronograma
localStorage.getItem('dcpt-pomodoro-settings')  // Config do Pomodoro
```

---

## 🔌 Comunicação API

### Base URL
```
API_URL = 'http://localhost:3001/api'
```

### Padrão de Requisições

```javascript
// Fetch wrapper utilizado
const apiCall = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    })
    return response.json()
}

// Exemplos de uso
await apiCall('/tasks')                           // GET
await apiCall('/tasks', { method: 'POST', body: JSON.stringify(task) })
await apiCall(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(updated) })
await apiCall(`/tasks/${id}`, { method: 'DELETE' })
```

---

## 🎨 Sistema de Componentes

### Hierarquia

```
App.jsx
├── Sidebar
│   └── NavItems
├── Header
│   └── QuoteDisplay
└── MainContent
    ├── Dashboard
    │   ├── StatsGrid
    │   ├── TodaySchedule
    │   ├── WeekOverview
    │   └── DailyQuote
    ├── Schedule
    │   ├── WeekSelector
    │   ├── DayCards
    │   │   └── TimeSlots (editable)
    │   ├── ExamChecklist
    │   └── ReportTemplate
    ├── Kanban
    │   ├── WeekSelector
    │   ├── DaySelector
    │   ├── TodayBanner
    │   └── KanbanBoard
    │       └── KanbanColumn
    │           └── TaskCard
    ├── Calendar
    │   ├── MonthNavigator
    │   └── CalendarGrid
    └── Pomodoro
        ├── TimerCircle
        ├── Controls
        ├── Settings
        └── Statistics
```

---

## 🔐 Considerações de Segurança

### Atual (Desenvolvimento)
- Sem autenticação
- CORS aberto (*)\
- Dados em texto plano

### Para Produção
```javascript
// 1. CORS restritivo
app.use(cors({ origin: 'https://seudominio.com' }))

// 2. Helmet para headers seguros
app.use(helmet())

// 3. Rate limiting
app.use(rateLimit({ windowMs: 15*60*1000, max: 100 }))

// 4. Validação de input
// Use bibliotecas como Joi ou express-validator

// 5. Banco de dados
// Migre de JSON para PostgreSQL/MongoDB
```

---

## 📊 Performance

### Otimizações Implementadas

1. **Lazy State Updates** - Debounce em buscas
2. **Memoização** - Cálculos pesados cacheados
3. **CSS Transitions** - Animações via GPU
4. **Fetch Paralelo** - Dados carregados simultaneamente

### Métricas Esperadas

| Métrica | Valor |
|---------|-------|
| First Contentful Paint | < 1s |
| Time to Interactive | < 2s |
| Bundle Size (gzip) | < 150KB |

---

## 🧪 Testes

### Estrutura Recomendada

```
__tests__/
├── components/
│   ├── Header.test.jsx
│   └── TaskCard.test.jsx
├── pages/
│   ├── Dashboard.test.jsx
│   └── Kanban.test.jsx
└── api/
    ├── tasks.test.js
    └── schedule.test.js
```

### Ferramentas Sugeridas
- **Vitest** - Unit tests
- **Testing Library** - Component tests
- **Playwright** - E2E tests

---

## 🚀 Escalabilidade

### Para Múltiplos Usuários

```
1. Autenticação (JWT)
2. Banco de dados (PostgreSQL)
3. Relacionamento user_id em todas tabelas
4. API Gateway (rate limiting, logging)
5. CDN para assets estáticos
```

### Diagrama de Arquitetura Escalável

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Vercel    │     │   Railway   │     │  Supabase   │
│  (Frontend) │────▶│  (Backend)  │────▶│ (Database)  │
└─────────────┘     └─────────────┘     └─────────────┘
```

---

## 📚 Referências

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide/)
- [Express.js](https://expressjs.com)
- [CSS Custom Properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
