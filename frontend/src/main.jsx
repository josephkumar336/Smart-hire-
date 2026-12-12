import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function api(path, token, options = {}) {
  if (!token || token === "demo") return null;
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.detail || "Request failed");
  }
  return response.status === 204 ? null : response.json();
}

const navItems = [
  ["overview", "Overview", "grid"],
  ["jobs", "Jobs", "briefcase"],
  ["candidates", "Candidates", "users"],
  ["interviews", "Interviews", "calendar"],
  ["analytics", "Analytics", "chart"],
  ["messages", "Messages", "message"],
];

const candidates = [
  { name: "Olivia Martin", role: "Senior Product Designer", score: 96, stage: "Interview", initials: "OM", color: "#e7efff" },
  { name: "Marcus Chen", role: "Full Stack Engineer", score: 94, stage: "Assessment", initials: "MC", color: "#ede9fe" },
  { name: "Sophia Williams", role: "Product Manager", score: 91, stage: "Shortlist", initials: "SW", color: "#dcfce7" },
  { name: "Daniel Kim", role: "Data Analyst", score: 89, stage: "Screening", initials: "DK", color: "#fee2e2" },
];

function Icon({ name, size = 20 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    chart: <><path d="M3 3v18h18M7 16l4-5 4 3 5-7"/></>,
    message: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    more: <><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    const form = new FormData(event.currentTarget);
    const isRegistration = mode === "register";
    const body = isRegistration
      ? { organization_name: form.get("organization"), full_name: form.get("name"), email: form.get("email"), password: form.get("password") }
      : { email: form.get("email"), password: form.get("password") };

    try {
      const response = await fetch(`${API_URL}/auth/${isRegistration ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Request failed");
      onLogin(data.access_token);
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <div className="auth-brand"><div className="brand-mark">S</div><span>SmartHire</span></div>
        <div className="visual-copy">
          <div className="eyebrow">INTELLIGENT TALENT ACQUISITION</div>
          <h1>Hire with<br/><span>greater clarity.</span></h1>
          <p>One intelligent workspace to source, assess, and hire exceptional people.</p>
        </div>
        <div className="visual-metrics">
          <div><strong>42%</strong><span>faster hiring</span></div>
          <div><strong>3.8x</strong><span>candidate quality</span></div>
          <div><strong>96%</strong><span>team satisfaction</span></div>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-heading">
            <p>{mode === "login" ? "Welcome back" : "Get started"}</p>
            <h2>{mode === "login" ? "Sign in to your workspace" : "Create your workspace"}</h2>
          </div>
          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <>
                <label>Organization<input name="organization" placeholder="Acme Inc." required /></label>
                <label>Full name<input name="name" placeholder="Alex Morgan" required /></label>
              </>
            )}
            <label>Work email<input name="email" type="email" placeholder="name@company.com" required /></label>
            <label>Password<div className="password-field"><input name="password" type="password" minLength="12" placeholder="At least 12 characters" required /><button type="button" tabIndex="-1">Show</button></div></label>
            {mode === "login" && <div className="form-options"><label className="check"><input type="checkbox"/> <span>Remember me</span></label><button type="button" className="text-button">Forgot password?</button></div>}
            <button className="primary-button" type="submit">{mode === "login" ? "Sign in" : "Create workspace"}<Icon name="arrow" size={18}/></button>
          </form>
          <button className="demo-button" type="button" onClick={() => onLogin("demo")}>Explore demo workspace</button>
          {message && <p className="auth-message">{message}</p>}
          <p className="auth-switch">{mode === "login" ? "New to SmartHire?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setMessage(""); }}>{mode === "login" ? "Create account" : "Sign in"}</button></p>
        </div>
      </section>
    </main>
  );
}

function PageHeader({ title, subtitle, action }) {
  return (
    <div className="page-header">
      <div><p>People workspace</p><h1>{title}</h1>{subtitle && <span>{subtitle}</span>}</div>
      {action}
    </div>
  );
}

function MetricCard({ label, value, change, tone, children }) {
  return (
    <article className="metric-card">
      <div className="metric-top"><span>{label}</span><button><Icon name="more" size={18}/></button></div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot"><span className={`change ${tone}`}>{change}</span>{children}</div>
    </article>
  );
}

function Overview() {
  return (
    <>
      <PageHeader title="Good morning, Alex" subtitle="Here is what is happening across your hiring workspace." action={<button className="primary-button compact"><Icon name="plus" size={17}/> Create job</button>} />
      <section className="metrics-grid">
        <MetricCard label="Open positions" value="12" change="+2" tone="positive">from last month</MetricCard>
        <MetricCard label="Total candidates" value="248" change="+18.2%" tone="positive">from last month</MetricCard>
        <MetricCard label="Avg. time to hire" value="18d" change="-3d" tone="positive">from last month</MetricCard>
        <MetricCard label="Interviews this week" value="16" change="+4" tone="positive">scheduled</MetricCard>
      </section>
      <section className="dashboard-grid">
        <article className="panel hiring-panel">
          <div className="panel-head"><div><h2>Hiring pipeline</h2><p>Active candidates by stage</p></div><button className="ghost-button">This quarter <span>⌄</span></button></div>
          <div className="pipeline-chart">
            {[48, 68, 54, 84, 72, 92, 78, 106, 96, 118, 108, 126].map((height, index) => <div className="bar-wrap" key={index}><div className={index === 11 ? "bar active" : "bar"} style={{ height: `${height}px` }}><span>{height}</span></div></div>)}
          </div>
          <div className="chart-labels"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div>
        </article>
        <article className="panel stage-panel">
          <div className="panel-head"><div><h2>Pipeline stages</h2><p>446 candidates</p></div></div>
          <div className="stage-list">
            {[["Applied","248","38","#4263eb"],["Screening","126","24","#7c88eb"],["Interview","58","16","#b79aef"],["Offer","14","6","#61baa9"]].map(([name,count,percent,color]) => (
              <div className="stage-row" key={name}><div className="stage-label"><span className="stage-dot" style={{ background: color }}/><span>{name}</span><strong>{count}</strong></div><div className="stage-track"><div style={{ width: `${percent}%`, background: color }}/></div></div>
            ))}
          </div>
        </article>
      </section>
      <section className="panel candidates-panel">
        <div className="panel-head"><div><h2>Top candidates</h2><p>Ranked by AI match score</p></div><button className="link-button">View all <Icon name="arrow" size={16}/></button></div>
        <div className="candidate-table">
          {candidates.map((candidate) => (
            <div className="candidate-row" key={candidate.name}>
              <div className="candidate-person"><div className="avatar" style={{ background: candidate.color }}>{candidate.initials}</div><div><strong>{candidate.name}</strong><span>{candidate.role}</span></div></div>
              <div className="match-score"><span className="score-ring">{candidate.score}</span><span>Match</span></div>
              <span className={`stage-badge ${candidate.stage.toLowerCase()}`}>{candidate.stage}</span>
              <button className="row-action"><Icon name="more" size={18}/></button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Jobs({ token }) {
  const [jobs, setJobs] = useState([
    ["Senior Product Designer","Design","24","8","Active"],
    ["Full Stack Engineer","Engineering","68","14","Active"],
    ["Product Marketing Manager","Marketing","41","6","Active"],
    ["Data Analyst","Analytics","32","4","Draft"],
  ]);
  useEffect(() => {
    api("/jobs", token).then((rows) => {
      if (rows) setJobs(rows.map((job) => [job.title, job.department, "—", "—", job.status]));
    }).catch(() => {});
  }, [token]);
  return (
    <>
      <PageHeader title="Jobs" subtitle="Manage open roles and hiring activity." action={<button className="primary-button compact"><Icon name="plus" size={17}/> Create job</button>} />
      <section className="panel data-panel">
        <div className="table-toolbar"><div className="search-box"><Icon name="search" size={17}/><input placeholder="Search jobs"/></div><button className="ghost-button">All departments <span>⌄</span></button></div>
        <div className="job-table"><div className="job-head"><span>Position</span><span>Department</span><span>Candidates</span><span>Interviews</span><span>Status</span><span></span></div>
          {jobs.map((job) => <div className="job-row" key={job[0]}><strong>{job[0]}</strong><span>{job[1]}</span><span>{job[2]}</span><span>{job[3]}</span><span className={`status ${job[4].toLowerCase()}`}>{job[4]}</span><button className="row-action"><Icon name="more" size={18}/></button></div>)}
        </div>
      </section>
    </>
  );
}

function Candidates({ token }) {
  const [candidateRows, setCandidateRows] = useState(candidates);
  useEffect(() => {
    api("/applications", token).then(async (applications) => {
      if (!applications) return;
      const rows = await api("/candidates", token);
      if (!rows) return;
      const scores = Object.fromEntries(applications.map((item) => [item.candidate_id, item.ai_score]));
      setCandidateRows(rows.map((row) => ({
        name: row.full_name,
        role: row.location || "Candidate",
        score: scores[row.id] || 72,
        stage: applications.find((item) => item.candidate_id === row.id)?.stage || "Applied",
        initials: row.full_name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
        color: "#e7efff",
      })));
    }).catch(() => {});
  }, [token]);
  return (
    <>
      <PageHeader title="Candidates" subtitle="Review and manage candidate pipelines." action={<button className="primary-button compact"><Icon name="plus" size={17}/> Add candidate</button>} />
      <section className="panel data-panel">
        <div className="table-toolbar"><div className="search-box"><Icon name="search" size={17}/><input placeholder="Search candidates"/></div><button className="ghost-button">All stages <span>⌄</span></button></div>
        <div className="candidate-table full"><div className="candidate-header"><span>Candidate</span><span>Match</span><span>Stage</span><span></span></div>
          {candidateRows.map((candidate) => <div className="candidate-row" key={candidate.name}><div className="candidate-person"><div className="avatar" style={{ background: candidate.color }}>{candidate.initials}</div><div><strong>{candidate.name}</strong><span>{candidate.role}</span></div></div><div className="match-score"><span className="score-ring">{candidate.score}</span><span>Match</span></div><span className={`stage-badge ${candidate.stage.toLowerCase()}`}>{candidate.stage}</span><button className="row-action"><Icon name="more" size={18}/></button></div>)}
        </div>
      </section>
    </>
  );
}

function Interviews() {
  const interviews = [
    ["09:30","Olivia Martin","Senior Product Designer","Alex Morgan"],
    ["11:00","Marcus Chen","Full Stack Engineer","Sarah Lee"],
    ["14:30","Sophia Williams","Product Manager","David Cole"],
  ];
  return (
    <>
      <PageHeader title="Interviews" subtitle="Wednesday, December 16" action={<button className="primary-button compact"><Icon name="plus" size={17}/> Schedule interview</button>} />
      <section className="interview-layout">
        <article className="panel calendar-panel"><div className="mini-calendar"><div className="calendar-title"><strong>December 2026</strong><span>‹ &nbsp; ›</span></div><div className="weekdays"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div><div className="days">{[29,30,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,1,2].map((d,i) => <button className={i===18?"today":i<2?"muted":""} key={i}>{d}</button>)}</div></div></article>
        <article className="panel agenda-panel"><div className="panel-head"><div><h2>Today’s agenda</h2><p>3 interviews scheduled</p></div></div><div className="agenda-list">{interviews.map((item,i)=><div className="agenda-item" key={item[1]}><div className="agenda-time">{item[0]}</div><div className="agenda-line"/><div><strong>{item[1]}</strong><span>{item[2]}</span><small>with {item[3]}</small></div>{i===0&&<button className="join-button">Join</button>}</div>)}</div></article>
      </section>
    </>
  );
}

function PlaceholderPage({ title, subtitle }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} action={<button className="primary-button compact">Export report</button>} />
      <section className="analytics-grid">
        <article className="panel analytics-main"><div className="panel-head"><div><h2>Hiring performance</h2><p>Applications and hires over time</p></div><button className="ghost-button">Last 6 months <span>⌄</span></button></div><div className="large-chart">{[44,58,50,72,64,88,76,96,82,112,98,126].map((h,i)=><div className="large-bar" key={i}><span style={{height:`${h}px`}} /></div>)}</div></article>
        <article className="panel source-panel"><div className="panel-head"><div><h2>Candidate sources</h2><p>Applications by channel</p></div></div>{[["LinkedIn","42%","#4263eb"],["Referrals","28%","#61baa9"],["Job boards","18%","#b79aef"],["Direct","12%","#f0b86a"]].map(([n,v,c])=><div className="source-row" key={n}><span>{n}</span><strong>{v}</strong><div><i style={{width:v,background:c}}/></div></div>)}</article>
      </section>
    </>
  );
}

function Dashboard({ token, onLogout }) {
  const [page, setPage] = useState("overview");
  const pageTitle = navItems.find((item) => item[0] === page)?.[1] || "Overview";
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="side-brand"><div className="brand-mark">S</div><span>SmartHire</span></div>
        <nav>
          <p className="nav-label">WORKSPACE</p>
          {navItems.map(([id,label,icon]) => <button key={id} className={page===id?"nav-item active":"nav-item"} onClick={()=>setPage(id)}><Icon name={icon} size={19}/><span>{label}</span>{id==="messages"&&<b>3</b>}</button>)}
        </nav>
        <div className="side-footer">
          <button className="org-switch"><div className="org-logo">A</div><div><strong>Acme Corp.</strong><span>Enterprise</span></div><span className="switch-dots">•••</span></button>
          <button className="nav-item" onClick={onLogout}><span className="logout-icon">↗</span><span>Sign out</span></button>
        </div>
      </aside>
      <main className="workspace">
        <header className="topbar">
          <div className="top-search"><Icon name="search" size={18}/><input placeholder={`Search ${pageTitle.toLower ? pageTitle.toLowerCase() : "workspace"}…`}/><kbd>⌘ K</kbd></div>
          <div className="top-actions"><button className="icon-button"><Icon name="bell" size={19}/><span className="notification-dot"/></button><div className="profile"><div className="avatar profile-avatar">AM</div><div><strong>Alex Morgan</strong><span>Admin</span></div></div></div>
        </header>
        <div className="content">
          {page==="overview"&&<Overview/>}
          {page==="jobs"&&<Jobs token={token}/>}
          {page==="candidates"&&<Candidates token={token}/>}
          {page==="interviews"&&<Interviews/>}
          {page==="analytics"&&<PlaceholderPage title="Analytics" subtitle="Recruitment trends and team performance."/>}
          {page==="messages"&&<PlaceholderPage title="Messages" subtitle="Coordinate conversations with candidates and the hiring team."/>}
        </div>
      </main>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("smarthire_token") || "");
  function login(nextToken) {
    if (nextToken === "demo") {
      setToken(nextToken);
      return;
    }
    localStorage.setItem("smarthire_token", nextToken);
    setToken(nextToken);
  }
  function logout() {
    localStorage.removeItem("smarthire_token");
    setToken("");
  }
  return token ? <Dashboard token={token} onLogout={logout}/> : <AuthScreen onLogin={login}/>;
}

createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);
