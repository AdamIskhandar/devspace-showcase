import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import Cover from "../components/Cover.jsx";
import LikeButton from "../components/LikeButton.jsx";
import { Loading, ErrorBox } from "../components/States.jsx";

export default function ProjectPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("live");

  useEffect(() => {
    setProject(null);
    api.getProject(id).then(setProject).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <ErrorBox error={error} />;
  if (!project) return <Loading label="opening project" />;

  return (
    <section className="section detail">
      <Link to="/projects" className="link">← back to projects</Link>

      <div className="detail-head">
        <div>
          <p className="eyebrow">{project.session}{project.sessionTitle && ` · ${project.sessionTitle}`}{project.featured && " · 🏆 project of the session"}</p>
          <h1 className="page-title">{project.title}</h1>
          <p className="muted">
            by <Link to={`/u/${project.slug}`} className="author">@{project.slug}</Link> ·{" "}
            {new Date(project.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
        <div className="detail-actions">
          <LikeButton project={project} big />
          <a className="btn btn-primary" href={project.liveUrl} target="_blank" rel="noreferrer">open live ↗</a>
          {project.githubUrl && (
            <a className="btn btn-ghost" href={project.githubUrl} target="_blank" rel="noreferrer">source code</a>
          )}
        </div>
      </div>

      <div className="seg tabs" role="tablist">
        <button role="tab" aria-selected={tab === "live"} className={tab === "live" ? "on" : ""} onClick={() => setTab("live")}>▶ try it</button>
        <button role="tab" aria-selected={tab === "shot"} className={tab === "shot" ? "on" : ""} onClick={() => setTab("shot")}>screenshot</button>
      </div>

      <div className="browser">
        <div className="terminal-bar">
          <i style={{ background: "#ff5f57" }} />
          <i style={{ background: "#febc2e" }} />
          <i style={{ background: "#28c840" }} />
          <span className="url">{project.liveUrl}</span>
        </div>
        {tab === "live" ? (
          <iframe
            src={project.liveUrl}
            title={project.title}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        ) : (
          <Cover project={project} className="detail-shot" />
        )}
      </div>
      <p className="muted small">Preview kosong? Sesetengah laman tak benarkan dipaparkan dalam iframe. Tekan “open live”.</p>

      <div className="detail-grid">
        {project.description && (
          <div className="panel">
            <h3 className="panel-title">// about</h3>
            <p>{project.description}</p>
          </div>
        )}
        {project.learned && (
          <div className="panel panel-accent">
            <h3 className="panel-title">// what i learned</h3>
            <p>{project.learned}</p>
          </div>
        )}
      </div>

      {project.tags?.length > 0 && (
        <div className="tags">
          {project.tags.map((t) => (
            <Link key={t} to={`/projects?tag=${t}`} className="tag">#{t}</Link>
          ))}
        </div>
      )}
    </section>
  );
}
