import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="section success">
      <p className="big-emoji mono">404</p>
      <h1 className="page-title">command not found</h1>
      <p className="muted">Halaman ini tak wujud.</p>
      <Link to="/" className="btn btn-primary">cd ~</Link>
    </section>
  );
}
