import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import ProjectCard from "../components/ProjectCard.jsx";
import { Loading, ErrorBox, Empty } from "../components/States.jsx";

export default function Gallery() {
  const [params, setParams] = useSearchParams();
  const [meta, setMeta] = useState({ sessions: [], tags: [], sessionTitles: {} });
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState(params.get("q") || "");

  const session = params.get("session") || "";
  const tag = params.get("tag") || "";
  const sort = params.get("sort") || "new";
  const search = params.get("q") || "";

  function update(key, value) {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next, { replace: true });
  }

  useEffect(() => {
    api.getMeta().then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => q !== search && update("q", q), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  useEffect(() => {
    setProjects(null);
    setError("");
    api.getProjects({ session, tag, q: search, sort }).then(setProjects).catch((e) => setError(e.message));
  }, [session, tag, search, sort]);

  return (
    <section className="section">
      <p className="eyebrow">// ls ./projects</p>
      <h1 className="page-title">All projects</h1>

      <div className="filters">
        <input
          className="input search"
          placeholder="search title, coder…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search"
        />
        <select className="input" value={session} onChange={(e) => update("session", e.target.value)} aria-label="Session">
          <option value="">all sessions</option>
          {meta.sessions.map((s) => (
            <option key={s} value={s}>{meta.sessionTitles?.[s] ? `${s} · ${meta.sessionTitles[s]}` : s}</option>
          ))}
        </select>
        <div className="seg" role="group" aria-label="Sort">
          <button className={sort === "new" ? "on" : ""} onClick={() => update("sort", "")}>newest</button>
          <button className={sort === "popular" ? "on" : ""} onClick={() => update("sort", "popular")}>most ♥</button>
        </div>
      </div>

      {meta.tags.length > 0 && (
        <div className="tags tag-filter">
          <button className={`tag ${!tag ? "on" : ""}`} onClick={() => update("tag", "")}>#all</button>
          {meta.tags.map((t) => (
            <button key={t} className={`tag ${tag === t ? "on" : ""}`} onClick={() => update("tag", t)}>#{t}</button>
          ))}
        </div>
      )}

      {error && <ErrorBox error={error} />}
      {!error && !projects && <Loading label="fetching projects" />}
      {projects?.length === 0 && <Empty>No projects match. Try another filter.</Empty>}
      {projects?.length > 0 && (
        <div className="grid">
          {projects.map((p) => <ProjectCard key={p._id} project={p} />)}
        </div>
      )}
    </section>
  );
}
