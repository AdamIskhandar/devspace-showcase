import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
import { DEMO } from "../api.js";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="nav">
      {DEMO && <div className="demo-bar">demo mode · data contoh sahaja</div>}
      <div className="nav-inner container">
        <Link to="/" className="brand" onClick={close}>
          <img src={import.meta.env.BASE_URL + "logo.svg"} alt="DevSpace" />
          <span className="brand-tag">showcase</span>
        </Link>
        <button className="nav-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "✕" : "☰"}
        </button>
        <nav className={open ? "nav-links open" : "nav-links"}>
          <NavLink to="/" end onClick={close}>~/home</NavLink>
          <NavLink to="/projects" onClick={close}>~/projects</NavLink>
          <Link to="/submit" className="btn btn-primary" onClick={close}>
            + ship project
          </Link>
        </nav>
      </div>
    </header>
  );
}
