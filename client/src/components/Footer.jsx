import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>
          <span className="muted">// built with</span> <span className="pink">♥</span>{" "}
          <span className="muted">by</span> Pixora Society · DevSpace
        </p>
        <p className="muted">
          Where Code Meets Creativity · <Link to="/admin">admin</Link>
        </p>
      </div>
    </footer>
  );
}
