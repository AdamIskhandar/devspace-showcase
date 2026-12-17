// Gambar projek, atau corak warna jika tiada gambar
const PALETTES = [
  ["#c6ff3d", "#1a2a00"],
  ["#ff5fd2", "#2a0022"],
  ["#4de8ff", "#00222a"],
  ["#9d7bff", "#140a33"],
  ["#ffb84d", "#2a1600"],
];

function hash(s) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

export default function Cover({ project, className = "" }) {
  if (project.imageUrl) {
    return <img className={`cover ${className}`} src={project.imageUrl} alt={`Screenshot of ${project.title}`} loading="lazy" />;
  }
  const [fg, bg] = PALETTES[hash(project.title) % PALETTES.length];
  return (
    <div className={`cover cover-gen ${className}`} style={{ "--fg": fg, "--bg": bg }} aria-hidden="true">
      <span>{"<" + project.title.replace(/\s+/g, "") + " />"}</span>
    </div>
  );
}
