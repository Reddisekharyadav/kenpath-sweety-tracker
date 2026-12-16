import { useEffect, useState } from 'react';
import { api } from './api.js';

const SLOTS = [
  ['morning_fasting', 'Morning fasting'],
  ['after_breakfast', 'After breakfast'],
  ['after_lunch', 'After lunch'],
  ['after_dinner', 'After dinner'],
];
const label = (s) => SLOTS.find(([v]) => v === s)?.[1] || s;
const today = () => new Date().toISOString().slice(0, 10);

function Auth({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: 'demo@sweety.app', password: '' });
  const [errors, setErrors] = useState({});
  const submit = async (e) => {
    e.preventDefault(); setErrors({});
    try {
      const data = mode === 'login' ? await api.login(form) : await api.register(form);
      localStorage.setItem('sweety_token', data.token);
      localStorage.setItem('sweety_user', JSON.stringify(data.user));
      onAuth(data.user);
    } catch (err) { setErrors(err.errors || { form: err.error || 'Something went wrong' }); }
  };
  return (
    <main className="card narrow">
      <h1>Sweety</h1><p>Blood glucose tracker</p>
      <form onSubmit={submit}>
        {mode === 'register' && <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />{errors.name && <span className="error">{errors.name}</span>}</label>}
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />{errors.email && <span className="error">{errors.email}</span>}</label>
        <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />{errors.password && <span className="error">{errors.password}</span>}</label>
        {errors.form && <p className="error">{errors.form}</p>}
        <button>{mode === 'login' ? 'Login' : 'Register'}</button>
      </form>
      <button className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New here? Register' : 'Already registered? Login'}
      </button>
      <p className="muted">Demo after seeding: demo@sweety.app / demo1234</p>
    </main>
  );
}

function ReportCard({ title, report }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      {report.count === 0 ? <p className="muted">No readings in this period yet.</p> : (
        <ul className="stats">
          <li>Highest<b>{report.highest} mg/dl</b></li>
          <li>Lowest<b>{report.lowest} mg/dl</b></li>
          <li>Average<b>{report.average.toFixed(1)} mg/dl</b></li>
          <li>Readings<b>{report.count}</b></li>
        </ul>)}
    </section>
  );
}

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('sweety_user') || 'null'));
  const [date, setDate] = useState(today());
  const [readings, setReadings] = useState([]);
  const [reports, setReports] = useState(null);
  const [form, setForm] = useState({ slot: 'morning_fasting', value: '' });
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState({});

  const load = async () => {
    const [r, rep] = await Promise.all([api.readings(date), api.reports(date)]);
    setReadings(r.readings); setReports(rep);
  };
  useEffect(() => { if (user) load().catch(() => {}); }, [user, date]);

  if (!user) return <Auth onAuth={setUser} />;

  const submit = async (e) => {
    e.preventDefault(); setErrors({});
    const body = { date, slot: form.slot, value: form.value === '' ? '' : Number(form.value) };
    try {
      if (editing) await api.updateReading(editing, body); else await api.addReading(body);
      setForm({ slot: 'morning_fasting', value: '' }); setEditing(null); await load();
    } catch (err) { setErrors(err.errors || { form: err.error || 'Something went wrong' }); }
  };

  return (
    <main>
      <header>
        <h1>Sweety</h1>
        <span>{user.name} <button className="link" onClick={() => { localStorage.clear(); setUser(null); }}>Logout</button></span>
      </header>

      <section className="card">
        <label>Date <input type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        {errors.date && <p className="error">{errors.date}</p>}
        <h2>Readings for {date}</h2>
        {readings.length === 0 ? <p className="muted">No readings for this day yet. Add your first below.</p> : (
          <table><thead><tr><th>Slot</th><th>Value</th><th></th></tr></thead>
            <tbody>{readings.map((r) => (
              <tr key={r.id}><td>{label(r.slot)}</td><td>{r.value} mg/dl</td>
                <td>
                  <button className="link" onClick={() => { setEditing(r.id); setForm({ slot: r.slot, value: r.value }); }}>Edit</button>
                  <button className="link" onClick={async () => { await api.deleteReading(r.id); load(); }}>Delete</button>
                </td></tr>))}
            </tbody></table>)}
        <form onSubmit={submit} className="row">
          <label>Slot
            <select value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })}>
              {SLOTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>{errors.slot && <span className="error">{errors.slot}</span>}</label>
          <label>Value (mg/dl)
            <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
            {errors.value && <span className="error">{errors.value}</span>}</label>
          <button>{editing ? 'Save changes' : 'Add reading'}</button>
          {editing && <button type="button" className="link" onClick={() => setEditing(null)}>Cancel</button>}
        </form>
        {errors.form && <p className="error">{errors.form}</p>}
      </section>

      {reports && <div className="grid">
        <ReportCard title="Daily report" report={reports.daily} />
        <ReportCard title="Month to date" report={reports.monthToDate} />
        <ReportCard title="Previous month" report={reports.monthly} />
      </div>}
    </main>
  );
}
