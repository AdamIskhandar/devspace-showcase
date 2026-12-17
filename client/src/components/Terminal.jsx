import { useEffect, useState } from "react";

const LINES = ["npm run build", "git push origin main", "vercel --prod", "echo \"shipped 🚀\""];

// Baris terminal yang menaip sendiri
export default function Terminal() {
  const [line, setLine] = useState(0);
  const [chars, setChars] = useState(0);

  useEffect(() => {
    const full = LINES[line];
    const done = chars >= full.length;
    const t = setTimeout(
      () => {
        if (!done) setChars(chars + 1);
        else {
          setLine((line + 1) % LINES.length);
          setChars(0);
        }
      },
      done ? 1400 : 55
    );
    return () => clearTimeout(t);
  }, [line, chars]);

  return (
    <div className="terminal" aria-hidden="true">
      <div className="terminal-bar">
        <i style={{ background: "#ff5f57" }} />
        <i style={{ background: "#febc2e" }} />
        <i style={{ background: "#28c840" }} />
        <span>~/devspace</span>
      </div>
      <p>
        <span className="lime">➜</span> <span className="cyan">devspace</span> {LINES[line].slice(0, chars)}
        <span className="caret">▌</span>
      </p>
    </div>
  );
}
