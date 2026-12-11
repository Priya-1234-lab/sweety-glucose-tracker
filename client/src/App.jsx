import React from "react";
import { useEffect, useMemo, useState } from "react";
import {
  Activity, CalendarDays, Check, ChevronDown, Droplet, HeartPulse,
  LogOut, Plus, Pencil, Trash2, TrendingUp, X
} from "lucide-react";
import { api } from "./api";

const SLOTS = ["Morning (fasting)", "After breakfast", "After lunch", "After dinner"];
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const emptyForm = () => ({ reading_date: today(), time_slot: SLOTS[0], value: "" });
const formatDate = (date) => {
  const [year, month, day] = String(date).slice(0, 10).split("-");
  return new Date(Number(year), Number(month) - 1, Number(day))
    .toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
};
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await api(`/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST", body: JSON.stringify(form)
      });
      onAuth(data);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <main className="auth-page">
    <section className="auth-card">
      <div className="brand-mark"><Droplet size={24} fill="currentColor" /></div>
      <p className="eyebrow">YOUR HEALTH, IN YOUR HANDS</p>
      <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="muted">A calmer way to keep track of your daily glucose readings.</p>
      <form onSubmit={submit} className="form-stack">
        {mode === "register" && <label>Full name<input required maxLength="100" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label>}
        <label>Email address<input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
        <label>Password<input required type="password" minLength="8" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /></label>
        {error && <p className="error">{error}</p>}
        <button className="primary-btn" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}</button>
      </form>
      <p className="switch-auth">{mode === "login" ? "New to Sweety?" : "Already have an account?"} <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create an account" : "Log in"}</button></p>
      <p className="fine-print">Sweety is a tracking tool, not a medical diagnosis service.</p>
    </section>
  </main>;
}

function StatCard({ title, value, unit, icon: Icon, tone }) {
  return <article className="stat-card">
    <div className={`stat-icon ${tone}`}><Icon size={19} /></div>
    <p>{title}</p>
    <strong>{value ?? "—"} <small>{value == null ? "" : unit}</small></strong>
  </article>;
}

function ReadingModal({ initial, onClose, onSave, busy }) {
  const [form, setForm] = useState(initial || emptyForm());
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    setError("");
    const value = Number(form.value);
    if (!form.value) return setError("Please enter a glucose value.");
    if (!Number.isInteger(value) || value < 40 || value > 600) return setError("Value must be between 40 and 600 mg/dl.");
    if (form.reading_date > today()) return setError("Date cannot be in the future.");
    try { await onSave({ ...form, value }); }
    catch (err) { setError(err.message); }
  }
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className="modal">
      <div className="modal-head"><div><p className="eyebrow">GLUCOSE LOG</p><h2>{initial?.id ? "Edit reading" : "Add a reading"}</h2></div><button className="icon-btn" onClick={onClose}><X /></button></div>
      <form className="form-stack" onSubmit={submit}>
        <label>Date<input type="date" max={today()} required value={form.reading_date?.slice(0, 10) || today()} onChange={e => setForm({ ...form, reading_date: e.target.value })} /></label>
        <label>Time slot<select value={form.time_slot} onChange={e => setForm({ ...form, time_slot: e.target.value })}>{SLOTS.map(slot => <option key={slot}>{slot}</option>)}</select></label>
        <label>Glucose value (mg/dl)<input type="number" min="40" max="600" step="1" required value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} placeholder="e.g. 110" /></label>
        <p className="hint">Enter a whole number between 40 and 600 mg/dl.</p>
        {error && <p className="error">{error}</p>}
        <div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" disabled={busy}>{busy ? "Saving..." : "Save reading"}</button></div>
      </form>
    </section>
  </div>;
}

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sweety_user")); } catch { return null; }
  });
  const [readings, setReadings] = useState([]);
  const [report, setReport] = useState(null);
  const [selectedDate, setSelectedDate] = useState(today());
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function acceptAuth(data) {
    localStorage.setItem("sweety_token", data.token);
    localStorage.setItem("sweety_user", JSON.stringify(data.user));
    setUser(data.user);
  }
  function logout() {
    localStorage.removeItem("sweety_token");
    localStorage.removeItem("sweety_user");
    setUser(null); setReadings([]); setReport(null);
  }

  async function loadData() {
    setLoading(true); setError("");
    try {
      const [r, summary] = await Promise.all([
        api("/readings"),
        api(`/readings/reports/summary?date=${selectedDate}`)
      ]);
      setReadings(r.readings || []);
      setReport(summary);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    if (user) loadData();
  }, [user, selectedDate]);

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener("sweety:logout", handler);
    return () => window.removeEventListener("sweety:logout", handler);
  }, []);

  async function saveReading(payload) {
    const editing = Boolean(modal?.id);
    const data = await api(editing ? `/readings/${modal.id}` : "/readings", {
      method: editing ? "PUT" : "POST", body: JSON.stringify(payload)
    });
    setModal(null); setNotice(data.message); await loadData();
  }
  async function deleteReading(id) {
    if (!window.confirm("Delete this reading?")) return;
    try {
      const data = await api(`/readings/${id}`, { method: "DELETE" });
      setNotice(data.message); await loadData();
    } catch (err) { setError(err.message); }
  }

  const todayReadings = useMemo(() => readings.filter(r => String(r.reading_date).slice(0, 10) === today()), [readings]);
  const remaining = Math.max(0, 4 - todayReadings.length);

  if (!user) return <AuthScreen onAuth={acceptAuth} />;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="logo"><span className="logo-icon"><Droplet fill="currentColor" /></span><span>Sweety<small>GLUCOSE TRACKER</small></span></div>
      <div className="side-note"><HeartPulse size={18} /><span>Small steps. Better awareness.</span></div>
      <div className="sidebar-bottom"><div className="avatar">{user.name?.charAt(0)?.toUpperCase()}</div><div className="user-meta"><strong>{user.name}</strong><small>{user.email}</small></div><button className="icon-btn logout" title="Log out" onClick={logout}><LogOut size={18} /></button></div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div><p className="eyebrow">YOUR PERSONAL HEALTH SPACE</p><h1>Hello, {user.name?.split(" ")[0]} <span>✦</span></h1><p className="muted">Here is an overview of your glucose tracking.</p></div><button className="primary-btn add-top" onClick={() => setModal(emptyForm())}><Plus size={18} /> Add reading</button></header>
      {notice && <div className="notice"><Check size={16} />{notice}<button onClick={() => setNotice("")}><X size={15} /></button></div>}
      {error && <div className="error-banner">{error}<button onClick={() => setError("")}><X size={15} /></button></div>}
      <section className="summary-row">
        <div className="summary-card"><div className="summary-card-top"><span>Today's entries</span><CalendarDays size={18} /></div><strong>{todayReadings.length}<small> / 4</small></strong><div className="progress"><span style={{ width: `${todayReadings.length * 25}%` }} /></div><p>{remaining ? `${remaining} ${remaining === 1 ? "slot" : "slots"} available today` : "Daily slots completed"}</p></div>
        <div className="summary-card soft"><div className="summary-card-top"><span>Daily average</span><Activity size={18} /></div><strong>{report?.daily?.average ?? "—"}<small>{report?.daily?.average == null ? "" : " mg/dl"}</small></strong><p>For the selected date</p></div>
        <div className="summary-card soft-lilac"><div className="summary-card-top"><span>Month-to-date</span><TrendingUp size={18} /></div><strong>{report?.monthToDate?.count ?? 0}<small> readings</small></strong><p>Since the first of this month</p></div>
      </section>

      <section className="section-heading"><div><p className="eyebrow">YOUR NUMBERS</p><h2>Reading reports</h2></div><label className="date-select"><CalendarDays size={17} /><input type="date" max={today()} value={selectedDate} onChange={e => setSelectedDate(e.target.value)} /></label></section>
      <section className="stats-grid">
        <StatCard title="Highest" value={report?.daily?.highest} unit="mg/dl" icon={TrendingUp} tone="peach" />
        <StatCard title="Lowest" value={report?.daily?.lowest} unit="mg/dl" icon={Activity} tone="mint" />
        <StatCard title="Average" value={report?.daily?.average} unit="mg/dl" icon={HeartPulse} tone="lavender" />
        <StatCard title="Readings" value={report?.daily?.count ?? 0} unit="entries" icon={Droplet} tone="blue" />
      </section>

      <section className="report-grid">
        <article className="panel daily-panel">
          <div className="panel-head"><div><p className="eyebrow">DAILY REPORT</p><h3>{formatDate(selectedDate)}</h3></div><span className="pill">{report?.daily?.count || 0} entries</span></div>
          {loading ? <p className="empty">Loading readings...</p> : report?.daily?.readings?.length ? <div className="reading-list">{report.daily.readings.map(r => <div className="reading-row" key={r.id}><div className="reading-dot"><Droplet size={16} /></div><div className="reading-info"><strong>{r.time_slot}</strong><small>{formatDate(r.reading_date)}</small></div><strong className="reading-value">{r.value}<small> mg/dl</small></strong><button className="icon-btn" title="Edit" onClick={() => setModal({ ...r, reading_date: String(r.reading_date).slice(0, 10), value: String(r.value) })}><Pencil size={16} /></button><button className="icon-btn danger-icon" title="Delete" onClick={() => deleteReading(r.id)}><Trash2 size={16} /></button></div>)}</div> : <div className="empty-state"><div className="empty-icon"><Droplet size={24} /></div><strong>No readings for this date</strong><p>Add a reading to see your daily report here.</p><button className="secondary-btn" onClick={() => setModal({ ...emptyForm(), reading_date: selectedDate })}><Plus size={16} /> Add first reading</button></div>}
        </article>
        <article className="panel period-panel">
          <div className="panel-head"><div><p className="eyebrow">MONTHLY OVERVIEW</p><h3>Period summaries</h3></div></div>
          <div className="period-block"><div><span>Month to date</span><small>{report?.monthToDate ? `${formatDate(report.monthToDate.startDate)} – ${formatDate(report.monthToDate.endDate)}` : "—"}</small></div><strong>{report?.monthToDate?.average ?? "—"}<small> mg/dl avg</small></strong></div>
          <div className="period-metrics"><span>Highest <b>{report?.monthToDate?.highest ?? "—"}</b></span><span>Lowest <b>{report?.monthToDate?.lowest ?? "—"}</b></span><span>Count <b>{report?.monthToDate?.count ?? 0}</b></span></div>
          <div className="period-block previous"><div><span>Previous month</span><small>{report?.previousMonth ? `${formatDate(report.previousMonth.startDate)} – ${formatDate(report.previousMonth.endDate)}` : "—"}</small></div><strong>{report?.previousMonth?.average ?? "—"}<small> mg/dl avg</small></strong></div>
          <div className="period-metrics"><span>Highest <b>{report?.previousMonth?.highest ?? "—"}</b></span><span>Lowest <b>{report?.previousMonth?.lowest ?? "—"}</b></span><span>Count <b>{report?.previousMonth?.count ?? 0}</b></span></div>
        </article>
      </section>
      <footer>Made for mindful tracking <span>·</span> Sweety is not a substitute for professional medical advice.</footer>
    </main>
    {modal && <ReadingModal initial={modal} onClose={() => setModal(null)} onSave={saveReading} />}
  </div>;
}
