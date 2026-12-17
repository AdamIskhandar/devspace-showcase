import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

const MAX = 5 * 1024 * 1024;

export default function Submit() {
  const [preview, setPreview] = useState("");
  const [status, setStatus] = useState({ state: "idle", message: "" });

  function onFile(e) {
    const file = e.target.files[0];
    if (!file) return setPreview("");
    if (file.size > MAX) {
      e.target.value = "";
      setPreview("");
      return setStatus({ state: "error", message: "Gambar mesti bawah 5 MB" });
    }
    setStatus({ state: "idle", message: "" });
    setPreview(URL.createObjectURL(file));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setStatus({ state: "loading", message: "" });
    try {
      const res = await api.submitProject(new FormData(e.target));
      setStatus({ state: "done", message: res.message });
      e.target.reset();
      setPreview("");
    } catch (err) {
      setStatus({ state: "error", message: err.message });
    }
  }

  if (status.state === "done") {
    return (
      <section className="section success">
        <p className="big-emoji">🚀</p>
        <h1 className="page-title">Shipped!</h1>
        <p className="lead">{status.message}</p>
        <div className="hero-cta">
          <Link to="/projects" className="btn btn-primary">browse projects</Link>
          <button className="btn btn-ghost" onClick={() => setStatus({ state: "idle", message: "" })}>submit another</button>
        </div>
      </section>
    );
  }

  return (
    <section className="section form-wrap">
      <p className="eyebrow">// git push showcase</p>
      <h1 className="page-title">Ship your project</h1>
      <p className="muted">Deploy dulu (Vercel atau Netlify), kemudian hantar link di sini. Admin akan semak sebelum ia dipaparkan.</p>

      <form className="form" onSubmit={onSubmit}>
        <div className="row2">
          <Field label="session code" hint="dari fasilitator">
            <input name="code" className="input mono" placeholder="DS1-K7QX2M" required autoComplete="off" />
          </Field>
          <Field label="your name" hint="nama panggilan, dipaparkan secara awam">
            <input name="name" className="input" placeholder="Aina" maxLength={40} required />
          </Field>
        </div>
        <Field label="project title">
          <input name="title" className="input" placeholder="Neon Todo" maxLength={80} required />
        </Field>
        <div className="row2">
          <Field label="live link" hint="wajib">
            <input name="liveUrl" type="url" className="input" placeholder="https://neon-todo.vercel.app" required />
          </Field>
          <Field label="github link" hint="pilihan">
            <input name="githubUrl" type="url" className="input" placeholder="https://github.com/aina/neon-todo" />
          </Field>
        </div>
        <Field label="description" hint="apa projek ini buat?">
          <textarea name="description" className="input" rows={3} maxLength={500} />
        </Field>
        <Field label="what i learned" hint="2–3 ayat">
          <textarea name="learned" className="input" rows={2} maxLength={300} />
        </Field>
        <Field label="tags" hint="pisahkan dengan koma, maksimum 5">
          <input name="tags" className="input mono" placeholder="react, css, api" />
        </Field>
        <Field label="screenshot or gif" hint="JPG, PNG, GIF, WEBP · bawah 5 MB">
          <label className="drop">
            <input name="image" type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={onFile} required />
            {preview ? <img src={preview} alt="Preview" /> : <span>+ drop or choose an image</span>}
          </label>
        </Field>

        {status.state === "error" && <p className="form-error">✖ {status.message}</p>}
        <button className="btn btn-primary btn-wide" disabled={status.state === "loading"}>
          {status.state === "loading" ? "uploading…" : "🚀 ship it"}
        </button>
      </form>
    </section>
  );
}

function Field({ label, hint, children }) {
  return (
    <div className="field">
      <span className="label">
        {label} {hint && <em>{hint}</em>}
      </span>
      {children}
    </div>
  );
}
