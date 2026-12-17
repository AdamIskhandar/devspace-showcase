import { Link } from "react-router-dom";
import Cover from "./Cover.jsx";
import LikeButton from "./LikeButton.jsx";

export default function ProjectCard({ project }) {
  return (
    <article className="card">
      <Link to={`/p/${project._id}`} className="card-link" aria-label={project.title} />
      <div className="card-media">
        <Cover project={project} />
        <span className="chip chip-session">{project.session}</span>
        {project.featured && <span className="chip chip-featured">🏆 featured</span>}
      </div>
      <div className="card-body">
        <h3>{project.title}</h3>
        <div className="card-meta">
          <Link to={`/u/${project.slug}`} className="author">@{project.slug}</Link>
          <LikeButton project={project} />
        </div>
        {project.tags?.length > 0 && (
          <div className="tags">
            {project.tags.map((t) => (
              <span key={t} className="tag">#{t}</span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
