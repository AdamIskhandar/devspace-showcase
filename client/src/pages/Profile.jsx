import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api.js";
import ProjectCard from "../components/ProjectCard.jsx";
import { Loading, ErrorBox } from "../components/States.jsx";

export default function Profile() {
  const { slug } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setUser(null);
    api.getUser(slug).then(setUser).catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <ErrorBox error={error} />;
  if (!user) return <Loading label={`whoami ${slug}`} />;

  const sessions = [...new Set(user.projects.map((p) => p.session))];

  return (
    <section className="section">
      <div className="profile">
        <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
        <div>
          <p className="eyebrow">// coder</p>
          <h1 className="page-title">@{user.slug}</h1>
          <p className="muted">
            {user.projects.length} project{user.projects.length > 1 ? "s" : ""} · {sessions.length} session
            {sessions.length > 1 ? "s" : ""} · ♥ {user.totalLikes}
          </p>
        </div>
      </div>

      {user.badges.length > 0 && (
        <div className="badges">
          {user.badges.map((b) => (
            <span key={b.id} className="badge"><span>{b.icon}</span> {b.label}</span>
          ))}
        </div>
      )}

      <h2 className="section-title"><span className="muted">//</span> journey</h2>
      <ol className="timeline">
        {user.projects.map((p) => (
          <li key={p._id}>
            <span className="dot" />
            <span className="muted">{p.session}</span> · {p.title}
          </li>
        ))}
      </ol>

      <div className="grid">
        {[...user.projects].reverse().map((p) => <ProjectCard key={p._id} project={p} />)}
      </div>
    </section>
  );
}
