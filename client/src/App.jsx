import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Bell,
  CheckCircle2,
  Circle,
  CreditCard,
  Flag,
  LayoutDashboard,
  ListTodo,
  Moon,
  Plus,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Target,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react'
import './App.css'

const STORAGE_KEY = 'track-dashboard-v1'

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'habits', label: 'Habits', icon: Sparkles },
  { id: 'tasks', label: 'Tasks', icon: ListTodo },
  { id: 'expenses', label: 'Expenses', icon: Wallet },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
]

const seed = {
  theme: 'dark',
  profile: { name: 'Arjun', role: 'Personal tracker' },
  habits: [
    { id: 'h1', name: 'Morning walk', streak: 12, done: true, color: '#3ee0b4' },
    { id: 'h2', name: 'Read 20 minutes', streak: 8, done: false, color: '#7aa7ff' },
    { id: 'h3', name: 'No late caffeine', streak: 5, done: true, color: '#f4b942' },
    { id: 'h4', name: 'Stretch / mobility', streak: 3, done: false, color: '#c9a0ff' },
  ],
  tasks: [
    { id: 't1', title: 'Review weekly budget', tag: 'Money', priority: 'High', done: false },
    { id: 't2', title: 'Plan grocery list', tag: 'Home', priority: 'Med', done: false },
    { id: 't3', title: 'Send project update', tag: 'Work', priority: 'High', done: true },
    { id: 't4', title: 'Book dentist checkup', tag: 'Health', priority: 'Low', done: false },
  ],
  expenses: [
    { id: 'e1', label: 'Groceries', amount: 48.2, category: 'Food', date: 'Dec 11' },
    { id: 'e2', label: 'Metro card', amount: 12, category: 'Transit', date: 'Dec 10' },
    { id: 'e3', label: 'Coffee', amount: 4.5, category: 'Food', date: 'Dec 10' },
    { id: 'e4', label: 'Headphones case', amount: 29, category: 'Shopping', date: 'Dec 08' },
    { id: 'e5', label: 'Utilities', amount: 86, category: 'Home', date: 'Dec 05' },
  ],
  goals: [
    { id: 'g1', title: 'Emergency fund', current: 2400, target: 5000, unit: '$' },
    { id: 'g2', title: 'Read 12 books', current: 7, target: 12, unit: '' },
    { id: 'g3', title: 'Run 50 km this month', current: 28, target: 50, unit: 'km' },
  ],
  week: [42, 58, 51, 73, 66, 80, 71],
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed
    return { ...seed, ...JSON.parse(raw) }
  } catch {
    return seed
  }
}

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function money(n) {
  return `$${Number(n).toFixed(2)}`
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [page, setPage] = useState('overview')
  const [query, setQuery] = useState('')
  const [drawer, setDrawer] = useState(false)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    document.documentElement.setAttribute('data-theme', state.theme)
  }, [state])

  const notify = (text) => {
    const id = uid('n')
    setToasts((t) => [...t, { id, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }

  const openAdd = (kind) => {
    setForm({})
    setModal(kind)
  }

  const submitModal = (e) => {
    e.preventDefault()
    if (modal === 'task' && form.title) {
      setState((s) => ({
        ...s,
        tasks: [
          { id: uid('t'), title: form.title, tag: form.tag || 'General', priority: form.priority || 'Med', done: false },
          ...s.tasks,
        ],
      }))
      notify('Task added')
    }
    if (modal === 'habit' && form.name) {
      setState((s) => ({
        ...s,
        habits: [
          ...s.habits,
          { id: uid('h'), name: form.name, streak: 0, done: false, color: form.color || '#3ee0b4' },
        ],
      }))
      notify('Habit created')
    }
    if (modal === 'expense' && form.label && form.amount) {
      setState((s) => ({
        ...s,
        expenses: [
          {
            id: uid('e'),
            label: form.label,
            amount: Number(form.amount),
            category: form.category || 'Other',
            date: 'Today',
          },
          ...s.expenses,
        ],
      }))
      notify('Expense logged')
    }
    if (modal === 'goal' && form.title && form.target) {
      setState((s) => ({
        ...s,
        goals: [
          ...s.goals,
          {
            id: uid('g'),
            title: form.title,
            current: Number(form.current) || 0,
            target: Number(form.target),
            unit: form.unit || '',
          },
        ],
      }))
      notify('Goal added')
    }
    setModal(null)
  }

  const spent = state.expenses.reduce((a, e) => a + e.amount, 0)
  const openTasks = state.tasks.filter((t) => !t.done).length
  const habitsDone = state.habits.filter((h) => h.done).length
  const goalAvg =
    state.goals.length === 0
      ? 0
      : Math.round(
          state.goals.reduce((a, g) => a + Math.min(100, (g.current / g.target) * 100), 0) /
            state.goals.length,
        )

  const filteredTasks = state.tasks.filter((t) =>
    t.title.toLowerCase().includes(query.toLowerCase()),
  )
  const filteredExpenses = state.expenses.filter((e) =>
    `${e.label} ${e.category}`.toLowerCase().includes(query.toLowerCase()),
  )

  const cats = useMemo(() => {
    const map = {}
    state.expenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount
    })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [state.expenses])

  return (
    <div className="shell">
      <div className="orb orb-a" />
      <div className="orb orb-b" />
      <div className="orb orb-c" />

      <aside className={`sidebar ${drawer ? 'open' : ''}`}>
        <div className="brand">
          <span className="mark">Tr</span>
          <div>
            <strong>Track</strong>
            <small>Daily command center</small>
          </div>
        </div>
        <nav>
          {NAV.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className={page === item.id ? 'nav-item active' : 'nav-item'}
                onClick={() => {
                  setPage(item.id)
                  setDrawer(false)
                }}
              >
                <Icon size={18} />
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="side-card">
          <p>Weekly focus</p>
          <h4>{goalAvg}% of goals</h4>
          <div className="mini-bar">
            <span style={{ width: `${goalAvg}%` }} />
          </div>
        </div>
      </aside>

      {drawer && <div className="scrim" onClick={() => setDrawer(false)} />}

      <main className="main">
        <header className="topbar">
          <button className="ghost menu" onClick={() => setDrawer(true)} aria-label="Open menu">
            ☰
          </button>
          <div className="search">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks, expenses, notes…"
            />
          </div>
          <div className="top-actions">
            <button
              className="icon-btn"
              onClick={() =>
                setState((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
              }
              aria-label="Toggle theme"
            >
              {state.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="icon-btn" onClick={() => notify('You are all caught up')} aria-label="Notifications">
              <Bell size={18} />
            </button>
            <button className="primary" onClick={() => openAdd(page === 'habits' ? 'habit' : page === 'expenses' ? 'expense' : page === 'goals' ? 'goal' : 'task')}>
              <Plus size={16} /> Add
            </button>
            <div className="avatar">{state.profile.name.slice(0, 1)}</div>
          </div>
        </header>

        {page === 'overview' && (
          <section className="page">
            <div className="hero-row">
              <div>
                <p className="kicker">Good morning</p>
                <h1>{state.profile.name}, here is your day.</h1>
                <p className="lede">Habits, money, and tasks in one calm view — built to stay out of your way.</p>
              </div>
              <div className="hero-chip">
                <Activity size={16} /> Live week · {state.week[state.week.length - 1]} pts
              </div>
            </div>

            <div className="kpi-grid">
              <Kpi label="Habits today" value={`${habitsDone}/${state.habits.length}`} hint="Keep the streak" accent />
              <Kpi label="Open tasks" value={openTasks} hint="Prioritize the high ones" />
              <Kpi label="Spent this period" value={money(spent)} hint={`${cats.length} categories`} />
              <Kpi label="Goal progress" value={`${goalAvg}%`} hint="Average across goals" gold />
            </div>

            <div className="grid-2">
              <article className="card">
                <div className="card-head">
                  <h3>Weekly rhythm</h3>
                  <span className="pill">Last 7 days</span>
                </div>
                <div className="bars">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                    <div key={`${d}-${i}`} className="bar-col">
                      <div className="bar-track">
                        <div style={{ height: `${state.week[i]}%` }} />
                      </div>
                      <small>{d}</small>
                    </div>
                  ))}
                </div>
              </article>

              <article className="card">
                <div className="card-head">
                  <h3>Today’s habits</h3>
                  <button className="text-btn" onClick={() => setPage('habits')}>
                    Manage
                  </button>
                </div>
                <ul className="list">
                  {state.habits.map((h) => (
                    <li key={h.id}>
                      <button
                        className="check"
                        style={{ color: h.color }}
                        onClick={() =>
                          setState((s) => ({
                            ...s,
                            habits: s.habits.map((x) =>
                              x.id === h.id
                                ? {
                                    ...x,
                                    done: !x.done,
                                    streak: !x.done ? x.streak + 1 : Math.max(0, x.streak - 1),
                                  }
                                : x,
                            ),
                          }))
                        }
                      >
                        {h.done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                      </button>
                      <span>{h.name}</span>
                      <em>{h.streak}d</em>
                    </li>
                  ))}
                </ul>
              </article>
            </div>

            <div className="grid-2">
              <article className="card">
                <div className="card-head">
                  <h3>Focus tasks</h3>
                  <button className="text-btn" onClick={() => setPage('tasks')}>
                    All tasks
                  </button>
                </div>
                <ul className="list">
                  {state.tasks.slice(0, 4).map((t) => (
                    <li key={t.id}>
                      <span className={`prio ${t.priority.toLowerCase()}`}>{t.priority}</span>
                      <span className={t.done ? 'done' : ''}>{t.title}</span>
                      <em>{t.tag}</em>
                    </li>
                  ))}
                </ul>
              </article>
              <article className="card">
                <div className="card-head">
                  <h3>Spending mix</h3>
                  <button className="text-btn" onClick={() => setPage('expenses')}>
                    Ledger
                  </button>
                </div>
                <ul className="cats">
                  {cats.map(([name, amt]) => (
                    <li key={name}>
                      <div>
                        <span>{name}</span>
                        <b>{money(amt)}</b>
                      </div>
                      <div className="mini-bar">
                        <span style={{ width: `${(amt / spent) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </section>
        )}

        {page === 'habits' && (
          <section className="page">
            <PageTitle title="Habits" subtitle="Tiny repeats that compound." onAdd={() => openAdd('habit')} addLabel="New habit" />
            <div className="habit-grid">
              {state.habits.map((h) => (
                <article key={h.id} className="card habit-card">
                  <div className="habit-top">
                    <span className="dot" style={{ background: h.color }} />
                    <button
                      className="icon-btn sm"
                      onClick={() =>
                        setState((s) => ({ ...s, habits: s.habits.filter((x) => x.id !== h.id) }))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <h3>{h.name}</h3>
                  <p>{h.streak} day streak</p>
                  <button
                    className={h.done ? 'primary ghost-fill' : 'primary'}
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        habits: s.habits.map((x) =>
                          x.id === h.id
                            ? { ...x, done: !x.done, streak: !x.done ? x.streak + 1 : Math.max(0, x.streak - 1) }
                            : x,
                        ),
                      }))
                    }
                  >
                    {h.done ? 'Completed today' : 'Mark done'}
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        {page === 'tasks' && (
          <section className="page">
            <PageTitle title="Tasks" subtitle="Clear the important things first." onAdd={() => openAdd('task')} addLabel="New task" />
            <div className="filter-row">
              {['All', 'Open', 'Done'].map((f) => (
                <span key={f} className="pill muted">
                  {f === 'All'
                    ? `${filteredTasks.length} shown`
                    : f === 'Open'
                      ? `${filteredTasks.filter((t) => !t.done).length} open`
                      : `${filteredTasks.filter((t) => t.done).length} done`}
                </span>
              ))}
            </div>
            <article className="card">
              <ul className="task-list">
                {filteredTasks.map((t) => (
                  <li key={t.id}>
                    <button
                      className="check"
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)),
                        }))
                      }
                    >
                      {t.done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                    </button>
                    <div>
                      <strong className={t.done ? 'done' : ''}>{t.title}</strong>
                      <small>
                        {t.tag} · {t.priority}
                      </small>
                    </div>
                    <span className={`prio ${t.priority.toLowerCase()}`}>{t.priority}</span>
                    <button
                      className="icon-btn sm"
                      onClick={() => setState((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== t.id) }))}
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          </section>
        )}

        {page === 'expenses' && (
          <section className="page">
            <PageTitle title="Expenses" subtitle="Know where the money went." onAdd={() => openAdd('expense')} addLabel="Log expense" />
            <div className="kpi-grid compact">
              <Kpi label="Total" value={money(spent)} />
              <Kpi label="Entries" value={state.expenses.length} />
              <Kpi label="Top category" value={cats[0]?.[0] || '—'} />
            </div>
            <article className="card">
              <ul className="task-list">
                {filteredExpenses.map((e) => (
                  <li key={e.id}>
                    <CreditCard size={18} className="muted-icon" />
                    <div>
                      <strong>{e.label}</strong>
                      <small>
                        {e.category} · {e.date}
                      </small>
                    </div>
                    <b>{money(e.amount)}</b>
                    <button
                      className="icon-btn sm"
                      onClick={() =>
                        setState((s) => ({ ...s, expenses: s.expenses.filter((x) => x.id !== e.id) }))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          </section>
        )}

        {page === 'goals' && (
          <section className="page">
            <PageTitle title="Goals" subtitle="Slow, visible progress." onAdd={() => openAdd('goal')} addLabel="New goal" />
            <div className="habit-grid">
              {state.goals.map((g) => {
                const pct = Math.min(100, Math.round((g.current / g.target) * 100))
                return (
                  <article key={g.id} className="card goal-card">
                    <div className="ring" style={{ background: `conic-gradient(var(--accent) ${pct * 3.6}deg, rgba(255,255,255,.08) 0)` }}>
                      <span>{pct}%</span>
                    </div>
                    <h3>{g.title}</h3>
                    <p>
                      {g.unit === '$' ? money(g.current) : `${g.current}${g.unit ? ` ${g.unit}` : ''}`} of{' '}
                      {g.unit === '$' ? money(g.target) : `${g.target}${g.unit ? ` ${g.unit}` : ''}`}
                    </p>
                    <div className="goal-actions">
                      <button
                        className="ghost"
                        onClick={() =>
                          setState((s) => ({
                            ...s,
                            goals: s.goals.map((x) =>
                              x.id === g.id ? { ...x, current: Math.min(x.target, x.current + x.target * 0.05) } : x,
                            ),
                          }))
                        }
                      >
                        + progress
                      </button>
                      <button
                        className="icon-btn sm"
                        onClick={() => setState((s) => ({ ...s, goals: s.goals.filter((x) => x.id !== g.id) }))}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {page === 'analytics' && (
          <section className="page">
            <PageTitle title="Analytics" subtitle="Patterns, not noise." />
            <div className="grid-2">
              <article className="card">
                <h3>Completion vs week</h3>
                <div className="bars tall">
                  {state.week.map((v, i) => (
                    <div key={i} className="bar-col">
                      <div className="bar-track">
                        <div style={{ height: `${v}%` }} />
                      </div>
                      <small>D{i + 1}</small>
                    </div>
                  ))}
                </div>
              </article>
              <article className="card">
                <h3>Snapshot</h3>
                <ul className="stats">
                  <li>
                    <Flag size={16} /> Task completion{' '}
                    <b>
                      {state.tasks.length
                        ? Math.round((state.tasks.filter((t) => t.done).length / state.tasks.length) * 100)
                        : 0}
                      %
                    </b>
                  </li>
                  <li>
                    <Sparkles size={16} /> Habits checked in <b>{habitsDone}</b>
                  </li>
                  <li>
                    <Wallet size={16} /> Average spend <b>{money(spent / Math.max(1, state.expenses.length))}</b>
                  </li>
                  <li>
                    <Target size={16} /> Goals on track <b>{goalAvg}%</b>
                  </li>
                </ul>
              </article>
            </div>
          </section>
        )}

        {page === 'settings' && (
          <section className="page">
            <PageTitle title="Settings" subtitle="Make Track feel like yours." />
            <article className="card form-card">
              <label>
                Display name
                <input
                  value={state.profile.name}
                  onChange={(e) =>
                    setState((s) => ({ ...s, profile: { ...s.profile, name: e.target.value } }))
                  }
                />
              </label>
              <label>
                Role / subtitle
                <input
                  value={state.profile.role}
                  onChange={(e) =>
                    setState((s) => ({ ...s, profile: { ...s.profile, role: e.target.value } }))
                  }
                />
              </label>
              <label>
                Appearance
                <select
                  value={state.theme}
                  onChange={(e) => setState((s) => ({ ...s, theme: e.target.value }))}
                >
                  <option value="dark">Forest night</option>
                  <option value="light">Paper day</option>
                </select>
              </label>
              <button
                className="ghost danger"
                onClick={() => {
                  localStorage.removeItem(STORAGE_KEY)
                  setState(seed)
                  notify('Dashboard reset')
                }}
              >
                Reset local data
              </button>
            </article>
          </section>
        )}
      </main>

      {modal && (
        <div className="modal-wrap" onClick={() => setModal(null)}>
          <form className="card modal" onClick={(e) => e.stopPropagation()} onSubmit={submitModal}>
            <div className="card-head">
              <h3>Add {modal}</h3>
              <button type="button" className="icon-btn sm" onClick={() => setModal(null)}>
                <X size={16} />
              </button>
            </div>
            {modal === 'task' && (
              <>
                <input required placeholder="Task title" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <input placeholder="Tag (Work, Home…)" value={form.tag || ''} onChange={(e) => setForm({ ...form, tag: e.target.value })} />
                <select value={form.priority || 'Med'} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option>High</option>
                  <option>Med</option>
                  <option>Low</option>
                </select>
              </>
            )}
            {modal === 'habit' && (
              <>
                <input required placeholder="Habit name" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input type="color" value={form.color || '#3ee0b4'} onChange={(e) => setForm({ ...form, color: e.target.value })} />
              </>
            )}
            {modal === 'expense' && (
              <>
                <input required placeholder="What did you buy?" value={form.label || ''} onChange={(e) => setForm({ ...form, label: e.target.value })} />
                <input required type="number" step="0.01" placeholder="Amount" value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                <input placeholder="Category" value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </>
            )}
            {modal === 'goal' && (
              <>
                <input required placeholder="Goal title" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <input type="number" placeholder="Current" value={form.current || ''} onChange={(e) => setForm({ ...form, current: e.target.value })} />
                <input required type="number" placeholder="Target" value={form.target || ''} onChange={(e) => setForm({ ...form, target: e.target.value })} />
                <input placeholder="Unit ($ or km)" value={form.unit || ''} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
              </>
            )}
            <button className="primary" type="submit">
              Save
            </button>
          </form>
        </div>
      )}

      <div className="toasts">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.text}
          </div>
        ))}
      </div>
    </div>
  )
}

function Kpi({ label, value, hint, accent, gold }) {
  return (
    <article className={`card kpi ${accent ? 'accent' : ''} ${gold ? 'gold' : ''}`}>
      <p>{label}</p>
      <h2>{value}</h2>
      {hint && <small>{hint}</small>}
    </article>
  )
}

function PageTitle({ title, subtitle, onAdd, addLabel }) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        <p className="lede">{subtitle}</p>
      </div>
      {onAdd && (
        <button className="primary" onClick={onAdd}>
          <Plus size={16} /> {addLabel}
        </button>
      )}
    </div>
  )
}
