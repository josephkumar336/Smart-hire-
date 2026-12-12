import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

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

const sampleJobs = [
  { id: "demo-job-1", title: "Senior Product Designer", department: "Design", location: "New York, NY", required_skills: "Figma, UX research", status: "active" },
  { id: "demo-job-2", title: "Full Stack Engineer", department: "Engineering", location: "Remote", required_skills: "React, Python, SQL", status: "active" },
  { id: "demo-job-3", title: "Product Marketing Manager", department: "Marketing", location: "Austin, TX", required_skills: "Go-to-market, analytics", status: "active" },
];
const sampleCandidates = candidates.map((candidate, index) => ({
  id: `demo-candidate-${index + 1}`,
  full_name: candidate.name,
  email: `${candidate.initials.toLowerCase()}@example.com`,
  skills: ["Figma, UX research, prototyping", "React, Python, SQL", "Product strategy, analytics", "SQL, Tableau, Python"][index],
}));
const sampleApplications = sampleCandidates.map((candidate, index) => ({
  id: `demo-application-${index + 1}`,
  candidate_id: candidate.id,
  job_id: sampleJobs[index % sampleJobs.length].id,
  ai_score: candidates[index].score,
  stage: candidates[index].stage.toLowerCase(),
  ai_summary: "Sample match based on overlapping candidate skills and role requirements.",
}));
const sampleInterviews = [
  { id: "demo-interview-1", application_id: sampleApplications[0].id, scheduled_at: "2026-12-16T09:30:00", interviewer_name: "Alex Morgan", duration_minutes: 45, interview_type: "Video call" },
  { id: "demo-interview-2", application_id: sampleApplications[1].id, scheduled_at: "2026-12-16T11:00:00", interviewer_name: "Sarah Lee", duration_minutes: 60, interview_type: "Technical" },
  { id: "demo-interview-3", application_id: sampleApplications[2].id, scheduled_at: "2026-12-16T14:30:00", interviewer_name: "David Cole", duration_minutes: 45, interview_type: "Video call" },
];
const sampleStats = {
  open_positions: sampleJobs.length,
  total_candidates: sampleCandidates.length,
  active_applications: sampleApplications.length,
  scheduled_interviews: sampleInterviews.length,
  average_match: 93,
  stage_counts: Object.fromEntries(["applied", "screening", "assessment", "interview", "shortlist", "offer", "hired", "rejected"].map((stage) => [
    stage,
    sampleApplications.filter((application) => application.stage === stage).length,
  ])),
};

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
    logout: <><path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-4"/></>,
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

function FormModal({ title, fields, submitLabel, onClose, onSubmit }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData.entries());
    try {
      await onSubmit(values);
      onClose();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="form-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading"><h2 id="modal-title">{title}</h2><button type="button" className="row-action" aria-label="Close" onClick={onClose}>×</button></div>
        <form onSubmit={submit}>
          {fields.map((field) => (
            <label key={field.name}>{field.label}
              {field.type === "textarea" ? <textarea name={field.name} required={field.required} maxLength={field.maxLength} rows={field.rows || 3} placeholder={field.placeholder}/> :
                field.type === "select" ? <select name={field.name} required={field.required} defaultValue={field.value || ""}><option value="" disabled>{field.placeholder || "Select…"}</option>{field.options.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select> :
                  <input name={field.name} type={field.type || "text"} required={field.required} minLength={field.minLength} maxLength={field.maxLength} min={field.min} placeholder={field.placeholder}/>}
            </label>
          ))}
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions"><button type="button" className="ghost-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button compact" disabled={saving}>{saving ? "Saving…" : submitLabel}</button></div>
        </form>
      </section>
    </div>
  );
}

function InlineNotice({ children, error = false }) {
  if (!children) return null;
  return <p className={error ? "inline-notice error" : "inline-notice"} role={error ? "alert" : "status"}>{children}</p>;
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

function Overview({ token, onNavigate }) {
  const [stats, setStats] = useState(() => token === "demo" ? sampleStats : { open_positions: 0, total_candidates: 0, active_applications: 0, scheduled_interviews: 0, average_match: 0, stage_counts: {} });
  const [topCandidates, setTopCandidates] = useState(() => token === "demo" ? sampleApplications.map((application) => ({
    application,
    candidate: sampleCandidates.find((item) => item.id === application.candidate_id),
  })) : []);
  const [error, setError] = useState("");
  const dataTag = token === "demo" ? "Sample" : "Live";
  useEffect(() => {
    if (token === "demo") return;
    Promise.all([api("/dashboard", token), api("/applications", token), api("/candidates", token)])
      .then(([dashboardData, applications, candidateRows]) => {
        setStats(dashboardData);
        const byId = Object.fromEntries(candidateRows.map((item) => [item.id, item]));
        setTopCandidates([...applications]
          .sort((a, b) => b.ai_score - a.ai_score)
          .filter((item) => byId[item.candidate_id])
          .slice(0, 4)
          .map((item) => ({ application: item, candidate: byId[item.candidate_id] })));
        setError("");
      })
      .catch((loadError) => setError(loadError.message));
  }, [token]);
  return (
    <>
      <PageHeader title="Good morning, Alex" subtitle="Here is what is happening across your hiring workspace." action={<button className="primary-button compact" onClick={() => onNavigate("jobs")}><Icon name="plus" size={17}/> Create job</button>} />
      <InlineNotice error>{error}</InlineNotice>
      <section className="metrics-grid">
        <MetricCard label="Open positions" value={stats.open_positions} change={dataTag} tone="positive">{token === "demo" ? "demo workspace" : "from database"}</MetricCard>
        <MetricCard label="Total candidates" value={stats.total_candidates} change={dataTag} tone="positive">in workspace</MetricCard>
        <MetricCard label="Active applications" value={stats.active_applications} change={dataTag} tone="positive">across all roles</MetricCard>
        <MetricCard label="Scheduled interviews" value={stats.scheduled_interviews} change={dataTag} tone="positive">all upcoming</MetricCard>
      </section>
      <section className="dashboard-grid">
        <article className="panel hiring-panel">
          <div className="panel-head"><div><h2>Hiring pipeline</h2><p>Applications by current stage</p></div></div>
          <div className="pipeline-chart">
            {["applied", "screening", "assessment", "interview", "offer", "hired"].map((stage) => {
              const count = stats.stage_counts?.[stage] || 0;
              const maxCount = Math.max(1, ...Object.values(stats.stage_counts || {}));
              const height = count ? Math.max(12, Math.round((count / maxCount) * 126)) : 4;
              return <div className="bar-wrap" key={stage}><div className={count ? "bar active" : "bar"} style={{ height: `${height}px` }} title={`${stage}: ${count}`}><span>{count}</span></div></div>;
            })}
          </div>
          <div className="chart-labels">{["Applied", "Screening", "Assessment", "Interview", "Offer", "Hired"].map((stage) => <span key={stage}>{stage}</span>)}</div>
        </article>
        <article className="panel stage-panel">
          <div className="panel-head"><div><h2>Matching snapshot</h2><p>Skill overlap prototype</p></div></div>
          <div className="match-snapshot"><strong>{stats.average_match || 0}<span>/100</span></strong><p>Average match score</p><div className="snapshot-track"><i style={{ width: `${Math.min(100, stats.average_match || 0)}%` }}/></div><span className="snapshot-caption">{stats.active_applications} scored applications</span></div>
          <div className="stage-list">
            {[["Applied","applied","#4263eb"],["Screening","screening","#7c88eb"],["Interview","interview","#b79aef"],["Offer","offer","#61baa9"]].map(([name,key,color]) => {
              const count = stats.stage_counts?.[key] || 0;
              const percent = stats.active_applications ? (count / stats.active_applications) * 100 : 0;
              return <div className="stage-row" key={key}><div className="stage-label"><span className="stage-dot" style={{ background: color }}/><span>{name}</span><strong>{count}</strong></div><div className="stage-track"><div style={{ width: `${percent}%`, background: color }}/></div></div>;
            })}
          </div>
        </article>
      </section>
      <section className="panel candidates-panel">
        <div className="panel-head"><div><h2>Top candidates</h2><p>Ranked by skills match score</p></div><button className="link-button" onClick={() => onNavigate("candidates")}>View all <Icon name="arrow" size={16}/></button></div>
        <div className="candidate-table">
          {topCandidates.length ? topCandidates.map(({ application, candidate }) => (
            <div className="candidate-row" key={application.id}>
              <div className="candidate-person"><div className="avatar" style={{ background: "#e7efff" }}>{candidate.full_name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</div><div><strong>{candidate.full_name}</strong><span>{candidate.skills || candidate.email}</span></div></div>
              <div className="match-score"><span className="score-ring">{application.ai_score}</span><span>Match</span></div>
              <span className={`stage-badge ${application.stage}`}>{application.stage}</span>
              <button className="row-action" title={application.ai_summary}><Icon name="more" size={18}/></button>
            </div>
          )) : <p className="empty-state">{token === "demo" ? "Sign in to see live candidate recommendations." : "Create applications to see candidate matches here."}</p>}
        </div>
      </section>
    </>
  );
}

function Jobs({ token }) {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function loadJobs() {
    if (token === "demo") {
      setJobs(sampleJobs);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const rows = await api("/jobs", token);
      setJobs(rows || []);
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadJobs();
  }, [token]);
  const visibleJobs = jobs.filter((job) => `${job.title} ${job.department} ${job.location}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <PageHeader title="Jobs" subtitle="Manage open roles and hiring activity." action={<button className="primary-button compact" onClick={() => setModal(true)}><Icon name="plus" size={17}/> Create job</button>} />
      <section className="panel data-panel">
        <div className="table-toolbar"><div className="search-box"><Icon name="search" size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search jobs"/></div><span className="result-count">{visibleJobs.length} positions</span></div>
        <InlineNotice error>{error}</InlineNotice>
        <div className="job-table"><div className="job-head"><span>Position</span><span>Department</span><span>Location</span><span>Required skills</span><span>Status</span><span></span></div>
          {loading ? <p className="empty-state">Loading positions…</p> : visibleJobs.length ? visibleJobs.map((job) => <div className="job-row" key={job.id}><strong>{job.title}</strong><span>{job.department}</span><span>{job.location}</span><span title={job.required_skills}>{job.required_skills || "—"}</span><span className={`status ${job.status}`}>{job.status}</span><span/></div>) : <p className="empty-state">{token === "demo" ? "Sign in to load and save your organization’s positions." : "No positions yet. Create a job to get started."}</p>}
        </div>
      </section>
      {modal && <FormModal title="Create a position" submitLabel="Create job" onClose={() => setModal(false)} fields={[
        { name: "title", label: "Job title", required: true, minLength: 2, maxLength: 160, placeholder: "e.g. Senior Product Designer" },
        { name: "department", label: "Department", required: true, minLength: 2, maxLength: 80, placeholder: "e.g. Product" },
        { name: "location", label: "Location", required: true, placeholder: "Remote or city" },
        { name: "required_skills", label: "Required skills (comma separated)", placeholder: "React, TypeScript, UX research" },
        { name: "description", label: "Description", type: "textarea", maxLength: 10000, placeholder: "Role responsibilities and requirements" },
        { name: "status", label: "Status", type: "select", required: true, value: "active", options: [{ value: "active", label: "Active" }, { value: "draft", label: "Draft" }] },
      ]} onSubmit={async (values) => {
        if (token === "demo") throw new Error("Sign in to save jobs to your organization.");
        await api("/jobs", token, { method: "POST", body: JSON.stringify(values) });
        await loadJobs();
      }}/>}
    </>
  );
}

function Candidates({ token }) {
  const [candidateRows, setCandidateRows] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [modal, setModal] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function loadCandidates() {
    if (token === "demo") {
      setCandidateRows(sampleCandidates);
      setApplications(sampleApplications);
      setJobs(sampleJobs);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [rows, applicationRows, jobRows] = await Promise.all([
        api("/candidates", token),
        api("/applications", token),
        api("/jobs", token),
      ]);
      setCandidateRows(rows || []);
      setApplications(applicationRows || []);
      setJobs(jobRows || []);
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadCandidates();
  }, [token]);
  const visibleCandidates = candidateRows.filter((candidate) =>
    `${candidate.full_name} ${candidate.email} ${candidate.skills}`.toLowerCase().includes(query.toLowerCase()));
  const initials = (name) => name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const stageOptions = ["applied", "screening", "assessment", "interview", "shortlist", "offer", "hired", "rejected"];
  return (
    <>
      <PageHeader title="Candidates" subtitle="Review candidate profiles, matching, and applications." action={<div className="header-actions"><button className="ghost-button" onClick={() => setModal("apply")} disabled={!candidateRows.length || !jobs.length}>Create application</button><button className="primary-button compact" onClick={() => setModal("candidate")}><Icon name="plus" size={17}/> Add candidate</button></div>} />
      <section className="panel data-panel">
        <div className="table-toolbar"><div className="search-box"><Icon name="search" size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search candidates"/></div><span className="result-count">{visibleCandidates.length} candidates</span></div>
        <InlineNotice error>{error}</InlineNotice>
        <div className="candidate-table full"><div className="candidate-header"><span>Candidate</span><span>Best match</span><span>Application stage</span><span></span></div>
          {loading ? <p className="empty-state">Loading candidates…</p> : visibleCandidates.length ? visibleCandidates.map((candidate) => {
            const application = applications.find((item) => item.candidate_id === candidate.id);
            return <div className="candidate-row" key={candidate.id}>
              <div className="candidate-person"><div className="avatar" style={{ background: "#e7efff" }}>{initials(candidate.full_name)}</div><div><strong>{candidate.full_name}</strong><span>{candidate.email} · {candidate.skills || "Skills not added"}</span></div></div>
              <div className="match-score"><span className="score-ring">{application?.ai_score ?? "—"}</span><span>{application ? "Match" : "No match"}</span></div>
              {application ? <select className="stage-select" value={application.stage} disabled={token === "demo"} aria-label={`Stage for ${candidate.full_name}`} onChange={async (event) => {
                try {
                  const updated = await api(`/applications/${application.id}`, token, { method: "PATCH", body: JSON.stringify({ stage: event.target.value }) });
                  setApplications((current) => current.map((item) => item.id === updated.id ? updated : item));
                } catch (updateError) { setError(updateError.message); }
              }}>{stageOptions.map((stage) => <option key={stage} value={stage}>{stage[0].toUpperCase() + stage.slice(1)}</option>)}</select> : <span className="stage-badge">Not applied</span>}
              <button className="row-action" title={application?.ai_summary || "Create an application to calculate match"}><Icon name="more" size={18}/></button>
            </div>;
          }) : <p className="empty-state">{token === "demo" ? "Sign in to manage your organization’s candidates." : "No candidates yet. Add a candidate to start a pipeline."}</p>}
        </div>
      </section>
      {modal === "candidate" && <FormModal title="Add a candidate" submitLabel="Save candidate" onClose={() => setModal("")} fields={[
        { name: "full_name", label: "Full name", required: true, minLength: 2, maxLength: 120, placeholder: "Candidate name" },
        { name: "email", label: "Email", type: "email", required: true, placeholder: "candidate@example.com" },
        { name: "phone", label: "Phone", placeholder: "+1 555 0100" },
        { name: "location", label: "Location", placeholder: "City or remote" },
        { name: "skills", label: "Skills (comma separated)", placeholder: "Python, SQL, analytics" },
        { name: "resume_text", label: "Resume text", type: "textarea", maxLength: 50000, placeholder: "Paste resume text for skills matching" },
      ]} onSubmit={async (values) => {
        if (token === "demo") throw new Error("Sign in to save candidates to your organization.");
        await api("/candidates", token, { method: "POST", body: JSON.stringify(values) });
        await loadCandidates();
      }}/>}
      {modal === "apply" && <FormModal title="Create an application" submitLabel="Calculate match" onClose={() => setModal("")} fields={[
        { name: "candidate_id", label: "Candidate", type: "select", required: true, placeholder: "Choose candidate", options: candidateRows.map((item) => ({ value: item.id, label: `${item.full_name} (${item.email})` })) },
        { name: "job_id", label: "Position", type: "select", required: true, placeholder: "Choose position", options: jobs.map((item) => ({ value: item.id, label: `${item.title} — ${item.department}` })) },
      ]} onSubmit={async (values) => {
        if (token === "demo") throw new Error("Sign in to create applications.");
        await api("/applications", token, { method: "POST", body: JSON.stringify(values) });
        await loadCandidates();
      }}/>}
    </>
  );
}

function Interviews({ token }) {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [candidatesById, setCandidatesById] = useState({});
  const [jobsById, setJobsById] = useState({});
  const [modal, setModal] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function loadInterviews() {
    if (token === "demo") {
      setInterviews(sampleInterviews);
      setApplications(sampleApplications);
      setCandidatesById(Object.fromEntries(sampleCandidates.map((item) => [item.id, item])));
      setJobsById(Object.fromEntries(sampleJobs.map((item) => [item.id, item])));
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [interviewRows, applicationRows, candidateRows, jobRows] = await Promise.all([
        api("/interviews", token),
        api("/applications", token),
        api("/candidates", token),
        api("/jobs", token),
      ]);
      setInterviews(interviewRows || []);
      setApplications(applicationRows || []);
      setCandidatesById(Object.fromEntries((candidateRows || []).map((item) => [item.id, item])));
      setJobsById(Object.fromEntries((jobRows || []).map((item) => [item.id, item])));
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { loadInterviews(); }, [token]);
  return (
    <>
      <PageHeader title="Interviews" subtitle="Coordinate upcoming interviews with your hiring team." action={<button className="primary-button compact" onClick={() => setModal(true)} disabled={!applications.length}><Icon name="plus" size={17}/> Schedule interview</button>} />
      <InlineNotice error>{error}</InlineNotice>
      <section className="interview-layout">
        <article className="panel calendar-panel"><div className="panel-head"><div><h2>Interview scheduling</h2><p>{interviews.length} scheduled</p></div></div><p className="calendar-help">Select “Schedule interview” to add an event to your organization’s calendar.</p></article>
        <article className="panel agenda-panel"><div className="panel-head"><div><h2>Upcoming interviews</h2><p>Sorted by scheduled time</p></div></div><div className="agenda-list">{loading ? <p className="empty-state">Loading interviews…</p> : interviews.length ? interviews.map((item) => {
          const application = applications.find((row) => row.id === item.application_id);
          const candidate = candidatesById[application?.candidate_id];
          const job = jobsById[application?.job_id];
          return <div className="agenda-item" key={item.id}><div className="agenda-time">{new Date(item.scheduled_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</div><div className="agenda-line"/><div><strong>{candidate?.full_name || "Candidate"}</strong><span>{job?.title || item.interview_type}</span><small>{item.interviewer_name ? `with ${item.interviewer_name}` : item.duration_minutes + " minutes"}</small></div>{item.meeting_url && <a className="join-button" href={item.meeting_url} target="_blank" rel="noreferrer">Join</a>}</div>;
        }) : <p className="empty-state">{token === "demo" ? "Sign in to view and schedule interviews." : "No interviews scheduled yet."}</p>}</div></article>
      </section>
      {modal && <FormModal title="Schedule interview" submitLabel="Schedule" onClose={() => setModal(false)} fields={[
        { name: "application_id", label: "Candidate and position", type: "select", required: true, placeholder: "Choose an application", options: applications.map((item) => {
          const candidate = candidatesById[item.candidate_id];
          const job = jobsById[item.job_id];
          return { value: item.id, label: `${candidate?.full_name || "Candidate"} — ${job?.title || "Position"}` };
        }) },
        { name: "scheduled_at", label: "Date and time", type: "datetime-local", required: true },
        { name: "duration_minutes", label: "Duration (minutes)", type: "number", min: 15, placeholder: "45" },
        { name: "interview_type", label: "Interview type", placeholder: "Video call" },
        { name: "interviewer_name", label: "Interviewer", placeholder: "Hiring manager" },
        { name: "meeting_url", label: "Meeting link", type: "url", placeholder: "https://…" },
        { name: "notes", label: "Notes", type: "textarea", placeholder: "Optional interview context" },
      ]} onSubmit={async (values) => {
        if (token === "demo") throw new Error("Sign in to schedule interviews.");
        await api("/interviews", token, { method: "POST", body: JSON.stringify({
          ...values,
          scheduled_at: new Date(values.scheduled_at).toISOString(),
          duration_minutes: Number(values.duration_minutes) || 45,
        }) });
        await loadInterviews();
      }}/>}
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
          <button className="nav-item mobile-logout" onClick={onLogout} aria-label="Sign out"><Icon name="logout" size={19}/><span>Sign out</span></button>
        </nav>
        <div className="side-footer">
          <button className="org-switch"><div className="org-logo">A</div><div><strong>Acme Corp.</strong><span>Enterprise</span></div><span className="switch-dots">•••</span></button>
          <button className="nav-item" onClick={onLogout}><span className="logout-icon">↗</span><span>Sign out</span></button>
        </div>
      </aside>
      <main className="workspace">
        <header className="topbar">
          <div className="top-search"><Icon name="search" size={18}/><input placeholder={`Search ${pageTitle.toLower ? pageTitle.toLowerCase() : "workspace"}…`}/><kbd>⌘ K</kbd></div>
          <div className="top-actions"><button className="icon-button"><Icon name="bell" size={19}/><span className="notification-dot"/></button><div className="profile"><div className="avatar profile-avatar">AM</div><div><strong>Alex Morgan</strong><span>{token === "demo" ? "Read-only demo" : "Admin"}</span></div></div></div>
        </header>
        <div className="content">
          {page==="overview"&&<Overview token={token} onNavigate={setPage}/>}
          {page==="jobs"&&<Jobs token={token}/>}
          {page==="candidates"&&<Candidates token={token}/>}
          {page==="interviews"&&<Interviews token={token}/>}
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

const root = import.meta.hot?.data.root || createRoot(document.getElementById("root"));
if (import.meta.hot) {
  import.meta.hot.dispose((data) => {
    data.root = root;
  });
}
root.render(<React.StrictMode><App/></React.StrictMode>);
