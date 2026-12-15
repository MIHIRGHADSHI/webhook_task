import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDownLeft, Bell, ChevronDown, CircleHelp, Inbox, LayoutDashboard, LogOut, Search, Settings2, ShieldCheck, SlidersHorizontal, Zap } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase();
const demo = [
  { id: 1, external_id: 'WA-1048', channel: 'whatsapp', sender: 'Maya Chen', message: 'Our checkout is down and customers cannot complete purchases. Please help immediately.', priority: 'HIGH', status: 'PROCESSED', created_at: new Date(Date.now() - 1000 * 60 * 14).toISOString() },
  { id: 2, external_id: 'EM-1047', channel: 'email', sender: 'Oliver James', message: 'Could you send over the updated onboarding guide when you have a moment?', priority: 'NORMAL', status: 'PROCESSED', created_at: new Date(Date.now() - 1000 * 60 * 52).toISOString() },
  { id: 3, external_id: 'WA-1046', channel: 'whatsapp', sender: 'Priya Sharma', message: 'Following up on the invoice from last week. I can arrange payment today.', priority: 'NORMAL', status: 'PROCESSED', created_at: new Date(Date.now() - 1000 * 60 * 130).toISOString() },
  { id: 4, external_id: 'EM-1045', channel: 'email', sender: 'Noah Williams', message: 'URGENT: we are seeing a critical outage across our EU workspace.', priority: 'HIGH', status: 'PROCESSED', created_at: new Date(Date.now() - 1000 * 60 * 280).toISOString() },
  { id: 5, external_id: 'WA-1044', channel: 'whatsapp', sender: 'Ava Martin', message: 'Thanks for the quick reply. Everything is working perfectly now.', priority: 'NORMAL', status: 'PROCESSED', created_at: new Date(Date.now() - 1000 * 60 * 400).toISOString() },
];

function timeAgo(value) {
  const minutes = Math.max(1, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('access') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tasks, setTasks] = useState(demo);
  const [usingDemo, setUsingDemo] = useState(!localStorage.getItem('access'));
  const [filter, setFilter] = useState('All messages');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  async function loadTasks(access = token) {
    const response = await fetch(`${API}/tasks/`, { headers: { Authorization: `Bearer ${access}` } });
    if (!response.ok) throw new Error('Could not load tasks. Check the API and your account.');
    const data = await response.json();
    setTasks(data.results || data);
    setUsingDemo(false);
  }

  useEffect(() => { if (token) loadTasks().catch((e) => setError(e.message)); }, []);

  async function login(event) {
    event.preventDefault(); setError('');
    try {
      const response = await fetch(`${API}/auth/token/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      if (!response.ok) throw new Error('Sign in failed. Check your username and password.');
      const data = await response.json(); localStorage.setItem('access', data.access); setToken(data.access); await loadTasks(data.access);
    } catch (e) { setError(e.message); }
  }

  function logout() { localStorage.removeItem('access'); setToken(''); setUsingDemo(true); setTasks(demo); }

  const visible = useMemo(() => tasks.filter((task) => {
    const matchesFilter = filter === 'All messages' || (filter === 'High priority' ? task.priority === 'HIGH' : task.channel === filter.toLowerCase());
    return matchesFilter && `${task.sender} ${task.message} ${task.external_id}`.toLowerCase().includes(query.toLowerCase());
  }), [tasks, filter, query]);
  const urgentCount = tasks.filter((task) => task.priority === 'HIGH').length;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Zap size={19} fill="currentColor" /></div><span>relay<span className="brand-dot">.</span></span></div>
      <div className="workspace-label">WORKSPACE</div>
      <button className="workspace-switch"><div className="workspace-avatar">A</div><span><b>Acme Studio</b><small>Free plan</small></span><ChevronDown size={15} /></button>
      <div className="nav-group"><div className="nav-caption">WORKSPACE</div><button className="nav-item active"><LayoutDashboard size={18} /> Overview</button><button className="nav-item"><Inbox size={18} /> Task inbox <span className="nav-count">{tasks.length}</span></button><button className="nav-item"><Activity size={18} /> Activity</button></div>
      <div className="nav-group nav-bottom"><div className="nav-caption">PREFERENCES</div><button className="nav-item"><Settings2 size={18} /> Settings</button><button className="nav-item"><CircleHelp size={18} /> Help center</button></div>
      <div className="profile"><div className="profile-avatar">JD</div><div className="profile-copy"><b>Jordan Davis</b><small>Workspace admin</small></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={16} /></button></div>
    </aside>

    <main className="main-content">
      <header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> <b>Overview</b></div><div className="top-actions"><button className="icon-button"><CircleHelp size={18} /></button><button className="icon-button notification"><Bell size={18} /><i /></button><div className="top-divider"/><div className="top-avatar">JD</div></div></header>
      <div className="page-wrap">
        <div className="page-heading"><div><div className="eyebrow">{today} <span className="live-dot"/> LIVE OVERVIEW</div><h1>Good morning, Jordan <span>✦</span></h1><p>Here’s what’s happening with your messages today.</p></div><button className="date-button">Last 7 days <ChevronDown size={15} /></button></div>
        {usingDemo && <div className="demo-banner"><span className="demo-icon"><ShieldCheck size={17}/></span><div><b>Preview mode</b><span>Showing sample tasks. Sign in to view your tenant’s live inbox.</span></div><button onClick={() => document.getElementById('login-panel')?.scrollIntoView({ behavior: 'smooth' })}>Connect account <span>→</span></button></div>}
        {error && <div className="error-banner">{error}</div>}
        <section className="stats-grid">
          <article className="stat-card"><div className="stat-top"><span>Total messages</span><span className="stat-icon violet"><Inbox size={17}/></span></div><div className="stat-number">{tasks.length.toString().padStart(2,'0')}</div><div className="stat-foot"><span className="trend">↗ 12.8%</span><span>vs. last week</span><div className="sparkline purple"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div></article>
          <article className="stat-card"><div className="stat-top"><span>High priority</span><span className="stat-icon coral"><Zap size={17}/></span></div><div className="stat-number">{urgentCount.toString().padStart(2,'0')}</div><div className="stat-foot"><span className="trend negative">↗ 4.3%</span><span>vs. last week</span><div className="sparkline coral-line"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div></article>
          <article className="stat-card"><div className="stat-top"><span>Avg. response time</span><span className="stat-icon blue"><Activity size={17}/></span></div><div className="stat-number">2.4<span className="stat-unit"> hrs</span></div><div className="stat-foot"><span className="trend">↘ 8.2%</span><span>faster this week</span><div className="sparkline blue-line"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div></article>
          <article className="stat-card"><div className="stat-top"><span>Resolved</span><span className="stat-icon green"><ArrowDownLeft size={17}/></span></div><div className="stat-number">94<span className="stat-unit">%</span></div><div className="stat-foot"><span className="trend">↗ 2.1%</span><span>vs. last week</span><div className="sparkline green-line"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></div></article>
        </section>

        <section className="inbox-panel"><div className="inbox-header"><div><div className="section-eyebrow">YOUR WORKSPACE</div><h2>Recent messages <span>{tasks.length}</span></h2></div><button className="outline-button"><SlidersHorizontal size={15}/> Filters <span className="filter-dot"/></button></div>
          <div className="inbox-toolbar"><div className="tabs">{['All messages','High priority','WhatsApp','Email'].map((name) => <button key={name} className={filter === name ? 'selected' : ''} onClick={() => setFilter(name)}>{name}{name === 'High priority' && <b>{urgentCount}</b>}</button>)}</div><label className="search-box"><Search size={16}/><input placeholder="Search messages..." value={query} onChange={(e) => setQuery(e.target.value)}/><kbd>⌘ K</kbd></label></div>
          <div className="table-wrap"><table><thead><tr><th>MESSAGE</th><th>CHANNEL</th><th>PRIORITY</th><th>RECEIVED</th><th></th></tr></thead><tbody>{visible.map((task) => <tr key={task.id}><td><div className="message-cell"><div className={`sender-avatar color-${String(task.id).slice(-1)}`}>{task.sender?.split(' ').map(x => x[0]).join('').slice(0,2) || '?'}</div><div><b>{task.sender || 'Unknown sender'}</b><span>{task.message}</span></div></div></td><td><span className={`channel ${task.channel}`}>{task.channel === 'whatsapp' ? <><span className="whatsapp-mark">◔</span> WhatsApp</> : <><span className="mail-mark">✉</span> Email</>}</span></td><td><span className={`priority ${task.priority.toLowerCase()}`}><i/> {task.priority === 'HIGH' ? 'High' : 'Normal'}</span></td><td className="time-cell">{timeAgo(task.created_at)}</td><td><button className="row-menu">···</button></td></tr>)}</tbody></table>{visible.length === 0 && <div className="empty-state">No messages match this view.</div>}</div>
          <div className="table-footer"><span>Showing <b>{visible.length}</b> of <b>{tasks.length}</b> messages</span><div><button disabled>← Previous</button><button className="next-button" disabled>Next →</button></div></div>
        </section>
        {!token && <section className="login-panel" id="login-panel"><div><div className="section-eyebrow">TENANT DASHBOARD</div><h2>Connect your workspace</h2><p>Sign in with a Django user linked to your tenant to load your private task inbox.</p></div><form onSubmit={login}><input aria-label="Username" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required/><input aria-label="Password" placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required/><button>Sign in</button></form></section>}
        <footer><span>© 2024 Relay Systems</span><span><i className="status-dot"/> All systems operational</span><a href="http://127.0.0.1:8000/api/docs/" target="_blank" rel="noreferrer">API documentation ↗</a></footer>
      </div>
    </main>
  </div>;
}
