import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import ProjectCard from "../components/ProjectCard.jsx";
import Terminal from "../components/Terminal.jsx";
import Cover from "../components/Cover.jsx";
import { Loading, ErrorBox } from "../components/States.jsx";

export default function Home() {
  const [meta, setMeta] = useState(null);
  const [popular, setPopular] = useState(null);
  const [latest, setLatest] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getMeta(), api.getProjects({ sort: "popular" }), api.getProjects({ sort: "new" })])
      .then(([m, p, l]) => {
        setMeta(m);
        setPopular(p);
        setLatest(l.slice(0, 6));
      })
      .catch((e) => setError(e.message));
  }, []);

  const featured = popular?.find((p) => p.featured) || popular?.[0];

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">// pixora society presents</p>
          <h1>
            Ship it.<br />
            <span className="grad">Show it.</span>
          </h1>
          <p className="lead">
            Every project built by DevSpace coders, live and clickable. Try them, steal ideas, and drop a ♥.
          </p>
          <div className="hero-cta">
            <Link to="/projects" className="btn btn-primary">browse projects →</Link>
            <Link to="/submit" className="btn btn-ghost">ship yours</Link>
          </div>
        </div>
        <Terminal />
      </section>

      {meta && (
        <section className="stats">
          <div><b className="lime">{meta.stats.projects}</b><span>projects shipped</span></div>
          <div><b className="pink">{meta.stats.coders}</b><span>coders</span></div>
          <div><b className="cyan">{meta.stats.likes}</b><span>likes given</span></div>
          <div><b className="violet">{meta.sessions.length}</b><span>sessions</span></div>
        </section>
      )}

      {error && <ErrorBox error={error} />}
      {!error && !popular && <Loading />}

      {featured && (
        <section className="section">
          <h2 className="section-title"><span className="muted">01.</span> spotlight</h2>
          <Link to={`/p/${featured._id}`} className="spotlight">
            <div className="spotlight-text">
              <span className="chip chip-featured">🏆 {featured.featured ? "project of the session" : "most liked"}</span>
              <h3>{featured.title}</h3>
              <p>{featured.description}</p>
              <p className="muted">@{featured.slug} · {featured.session} · ♥ {featured.likes}</p>
            </div>
            <SpotlightCover project={featured} />
          </Link>
        </section>
      )}

      {latest?.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2 className="section-title"><span className="muted">02.</span> fresh deploys</h2>
            <Link to="/projects" className="link">view all →</Link>
          </div>
          <div className="grid">
            {latest.map((p) => <ProjectCard key={p._id} project={p} />)}
          </div>
        </section>
      )}

      {latest?.length === 0 && (
        <section className="section empty-hero">
          <h2>No projects yet 👀</h2>
          <p className="muted">Be the first to ship one.</p>
          <Link to="/submit" className="btn btn-primary">+ ship project</Link>
        </section>
      )}
    </>
  );
}

function SpotlightCover({ project }) {
  return <Cover project={project} className="spotlight-cover" />;
}
