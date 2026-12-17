import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import Cover from "../components/Cover.jsx";
import { Loading, ErrorBox, Empty } from "../components/States.jsx";

const TOKEN_KEY = "devspace-admin";

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || "");
  if (!token) return <Login onLogin={(t) => { sessionStorage.setItem(TOKEN_KEY, t); setToken(t); }} />;
  return <Dashboard token={token} onLogout={() => { sessionStorage.removeItem(TOKEN_KEY); setToken(""); }} />;
}

function Login({ onLogin }) {
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    try {
      const { token } = await api.adminLogin(new FormData(e.target).get("password"));
      onLogin(token);
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <section className="section form-wrap narrow">
      <p className="eyebrow">// sudo</p>
      <h1 className="page-title">Admin</h1>
      <form className="form" onSubmit={submit}>
        <input name="password" type="password" className="input" placeholder="password" required autoFocus />
        {error && <p className="form-error">✖ {error}</p>}
        <button className="btn btn-primary btn-wide">login</button>
      </form>
    </section>
  );
}

function Dashboard({ token, onLogout }) {
  const [status, setStatus] = useState("pending");
  const [list, setList] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    if (status === "sessions") return;
    setList(null);
    setError("");
    try {
      setList(await api.adminList(token, status));
    } catch (e) {
      if (e.message.includes("login")) onLogout();
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function act(fn) {
    try {
      await fn();
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section className="section">
      <div className="section-head">
        <div>
          <p className="eyebrow">// sudo</p>
          <h1 className="page-title">Review queue</h1>
        </div>
        <button className="btn btn-ghost" onClick={onLogout}>logout</button>
      </div>

      <div className="seg tabs">
        <button className={status === "pending" ? "on" : ""} onClick={() => setStatus("pending")}>pending</button>
        <button className={status === "approved" ? "on" : ""} onClick={() => setStatus("approved")}>live</button>
        <button className={status === "sessions" ? "on" : ""} onClick={() => setStatus("sessions")}>sessions</button>
      </div>

      {status === "sessions" ? <Sessions token={token} onLogout={onLogout} /> : <>

      {error && <ErrorBox error={error} />}
      {!error && !list && <Loading />}
      {list?.length === 0 && <Empty>{status === "pending" ? "Inbox zero ✨ tiada projek menunggu." : "Belum ada projek live."}</Empty>}

      <div className="admin-list">
        {list?.map((p) => (
          <div key={p._id} className="admin-row">
            <Cover project={p} className="admin-thumb" />
            <div className="admin-info">
              <h3>{p.title} {p.featured && "🏆"}</h3>
              <p className="muted small">@{p.slug} · {p.session} · {new Date(p.createdAt).toLocaleString("en-GB")}</p>
              {p.description && <p className="small">{p.description}</p>}
              <p className="small">
                <a href={p.liveUrl} target="_blank" rel="noreferrer" className="link">live ↗</a>
                {p.githubUrl && <> · <a href={p.githubUrl} target="_blank" rel="noreferrer" className="link">github ↗</a></>}
                {status === "approved" && <> · <Link to={`/p/${p._id}`} className="link">view</Link></>}
              </p>
            </div>
            <div className="admin-actions">
              {status === "pending" ? (
                <button className="btn btn-primary" onClick={() => act(() => api.adminUpdate(token, p._id, { approved: true }))}>✓ approve</button>
              ) : (
                <>
                  <button className="btn btn-ghost" onClick={() => act(() => api.adminUpdate(token, p._id, { featured: !p.featured }))}>
                    {p.featured ? "unfeature" : "🏆 feature"}
                  </button>
                  <button className="btn btn-ghost" onClick={() => act(() => api.adminUpdate(token, p._id, { approved: false }))}>hide</button>
                </>
              )}
              <DeleteButton onConfirm={() => act(() => api.adminDelete(token, p._id))} />
            </div>
          </div>
        ))}
      </div>
      </>}
    </section>
  );
}

// Tekan sekali untuk "sure?", tekan lagi untuk padam
function DeleteButton({ onConfirm }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button className="btn btn-danger" onClick={() => (armed ? onConfirm() : setArmed(true))}>
      {armed ? "sure? click again" : "delete"}
    </button>
  );
}

// ---------- Sesi & kod sesi ----------
function Sessions({ token, onLogout }) {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const [fresh, setFresh] = useState("");

  async function load() {
    try {
      setList(await api.sessionList(token));
    } catch (e) {
      if (e.message.includes("login")) onLogout();
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function create(e) {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    setBusy(true);
    setError("");
    try {
      const s = await api.sessionCreate(token, { name: fd.get("name"), title: fd.get("title") });
      setFresh(s._id);
      form.reset();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function act(fn) {
    setError("");
    try {
      await fn();
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function copy(code) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      setError("Tak dapat salin. Salin kod secara manual.");
    }
  }

  return (
    <>
      <form className="session-form" onSubmit={create}>
        <div className="field">
          <span className="label">session name <em>contoh: DevSpace #3</em></span>
          <input name="name" className="input" placeholder="DevSpace #3" maxLength={40} required />
        </div>
        <div className="field">
          <span className="label">title <em>pilihan</em></span>
          <input name="title" className="input" placeholder="Intro to APIs" maxLength={80} />
        </div>
        <button className="btn btn-primary" disabled={busy}>{busy ? "generating…" : "⚡ generate code"}</button>
      </form>

      {error && <ErrorBox error={error} />}
      {!list && !error && <Loading label="loading sessions" />}
      {list?.length === 0 && <Empty>Belum ada sesi. Jana kod pertama di atas.</Empty>}

      <div className="session-list">
        {list?.map((s) => (
          <div key={s._id} className={`session-row ${s.active ? "" : "off"} ${fresh === s._id ? "fresh" : ""}`}>
            <div className="session-info">
              <h3>{s.name}</h3>
              <EditableTitle value={s.title} onSave={(title) => act(() => api.sessionUpdate(token, s._id, { title }))} />
              <p className="muted small">{s.projects} project{s.projects === 1 ? "" : "s"} · {s.active ? "🟢 open" : "⚪ closed"}</p>
            </div>
            <button className="session-code" onClick={() => copy(s.code)} title="Copy code">
              {s.code}
              <span>{copied === s.code ? "copied ✓" : "tap to copy"}</span>
            </button>
            <div className="admin-actions">
              <button className="btn btn-ghost" onClick={() => act(() => api.sessionUpdate(token, s._id, { active: !s.active }))}>
                {s.active ? "close" : "reopen"}
              </button>
              <button className="btn btn-ghost" onClick={() => act(() => api.sessionUpdate(token, s._id, { regenerate: true }))}>↻ new code</button>
              <DeleteButton onConfirm={() => act(() => api.sessionDelete(token, s._id))} />
            </div>
          </div>
        ))}
      </div>
      <p className="muted small">Tutup sesi bila kelas tamat supaya kod tak boleh diguna lagi. Projek yang sudah dihantar kekal.</p>
    </>
  );
}

function EditableTitle({ value, onSave }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value || "");
  if (!editing) {
    return (
      <button className="title-edit" onClick={() => { setText(value || ""); setEditing(true); }}>
        {value || <span className="muted">+ add title</span>} <span className="muted">✎</span>
      </button>
    );
  }
  return (
    <form
      className="title-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(text);
        setEditing(false);
      }}
    >
      <input className="input" value={text} onChange={(e) => setText(e.target.value)} maxLength={80} autoFocus />
      <button className="btn btn-primary">save</button>
      <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>cancel</button>
    </form>
  );
}
