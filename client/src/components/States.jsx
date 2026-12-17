export function Loading({ label = "loading" }) {
  return (
    <p className="state">
      <span className="lime">$</span> {label}<span className="caret">_</span>
    </p>
  );
}

export function ErrorBox({ error }) {
  return (
    <p className="state state-error">
      <span className="pink">✖ error:</span> {error}
    </p>
  );
}

export function Empty({ children }) {
  return <p className="state">{children}</p>;
}
