// Data contoh untuk VITE_DEMO=true (tiada backend diperlukan)
const now = Date.now();
const day = 86400000;
const P = (i, o) => ({
  _id: "demo" + i,
  description: "A small app built during DevSpace.",
  learned: "",
  tags: ["react"],
  imageUrl: "",
  liveUrl: "https://react.dev",
  githubUrl: "https://github.com",
  likes: 0,
  featured: false,
  createdAt: new Date(now - i * day).toISOString(),
  ...o,
  slug: o.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
});

let projects = [
  P(1, { name: "Aina", title: "Neon Todo", session: "DevSpace #1", tags: ["react", "css"], likes: 42, featured: true,
    description: "A to-do list with a neon glow, keyboard shortcuts and a confetti burst when every task is done.",
    learned: "State updates are not instant. I learned to use the updater function for setTasks." }),
  P(2, { name: "Hakim", title: "Pomodoro Pal", session: "DevSpace #1", tags: ["react", "timer"], likes: 31,
    description: "A focus timer that changes colour as the break gets closer.", learned: "useEffect cleanup for intervals." }),
  P(3, { name: "Mei Ling", title: "Kopi Counter", session: "DevSpace #1", tags: ["react", "localstorage"], likes: 18,
    description: "Track how many cups of kopi you drink during exam week.", learned: "Saving state to localStorage." }),
  P(4, { name: "Arjun", title: "Lepak Finder", session: "DevSpace #2", tags: ["react", "api"], likes: 27,
    description: "Find the nearest mamak that is still open, deployed on Vercel.", learned: "Environment variables on Vercel." }),
  P(5, { name: "Aina", title: "Pixel Diary", session: "DevSpace #2", tags: ["react", "css"], likes: 15,
    description: "A daily mood journal drawn as a pixel grid.", learned: "My first pull request!" }),
  P(6, { name: "Danish", title: "Quiz Kilat", session: "DevSpace #2", tags: ["react", "game"], likes: 22,
    description: "A 10-second quiz game about Malaysian trivia.", learned: "Lifting state up to share the score." }),
  P(7, { name: "Sofea", title: "Habit Streaks", session: "DevSpace #1", tags: ["react"], likes: 9,
    description: "Keep your streak alive. Miss a day and the flame goes out.", learned: "Mapping over arrays with keys." }),
  P(8, { name: "Aina", title: "Weather Vibes", session: "DevSpace #3", tags: ["react", "api", "router"], likes: 11,
    description: "Weather app that picks a playlist mood for the forecast.", learned: "React Router and fetching data." }),
];
let pending = [
  P(20, { name: "Irfan", title: "Kalkulator CGPA", session: "DevSpace #2", tags: ["react"], description: "Calculate your CGPA per semester." }),
];

let sessions = [
  { _id: "s1", name: "DevSpace #1", title: "Intro to React.js", code: "DS1-K7QX2M", active: false },
  { _id: "s2", name: "DevSpace #2", title: "Take your app live", code: "DS2-PH4RTN", active: true },
  { _id: "s3", name: "DevSpace #3", title: "", code: "DS3-W9ZBEC", active: true },
];
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const genCode = (name) =>
  `DS${(String(name).match(/\d+/) || [""])[0]}-` +
  Array.from({ length: 6 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join("");
const titleOf = (name) => sessions.find((s) => s.name === name)?.title || "";

const wait = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 250));
const visible = () => projects.filter(Boolean);

export const api = {
  getProjects: ({ session, tag, q, sort } = {}) => {
    let list = visible();
    if (session) list = list.filter((p) => p.session === session);
    if (tag) list = list.filter((p) => p.tags.includes(tag));
    if (q) {
      const s = q.toLowerCase();
      list = list.filter((p) => [p.title, p.name, p.description].some((t) => t.toLowerCase().includes(s)));
    }
    list = [...list].sort((a, b) =>
      sort === "popular" ? b.likes - a.likes : new Date(b.createdAt) - new Date(a.createdAt)
    );
    return wait(list);
  },
  getMeta: () => {
    const list = visible();
    return wait({
      sessions: [...new Set(list.map((p) => p.session))].sort(),
      tags: [...new Set(list.flatMap((p) => p.tags))].sort(),
      sessionTitles: Object.fromEntries(sessions.filter((x) => x.title).map((x) => [x.name, x.title])),
      stats: { projects: list.length, coders: new Set(list.map((p) => p.slug)).size, likes: list.reduce((n, p) => n + p.likes, 0) },
    });
  },
  getProject: (id) => {
    const p = visible().find((x) => x._id === id);
    return p ? wait({ ...p, sessionTitle: titleOf(p.session) }) : Promise.reject(new Error("Projek tidak dijumpai"));
  },
  getUser: (slug) => {
    const list = visible().filter((p) => p.slug === slug).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    if (!list.length) return Promise.reject(new Error("Coder tidak dijumpai"));
    const sessions = new Set(list.map((p) => p.session));
    const totalLikes = list.reduce((n, p) => n + p.likes, 0);
    const badges = [{ id: "first-deploy", label: "First Deploy", icon: "🚀" }];
    if (sessions.size >= 3) badges.push({ id: "three", label: "3 Sessions Done", icon: "🧩" });
    if (totalLikes >= 20) badges.push({ id: "fav", label: "Crowd Favourite", icon: "🔥" });
    if (list.some((p) => p.featured)) badges.push({ id: "pots", label: "Project of the Session", icon: "🏆" });
    return wait({ name: list[0].name, slug, projects: list, totalLikes, badges });
  },
  submitProject: (fd) => {
    const s = sessions.find((x) => x.active && x.code === String(fd.get("code")).trim().toUpperCase());
    if (!s) return Promise.reject(new Error("Kod sesi tidak sah atau sudah ditutup (demo: guna DS2-PH4RTN)"));
    pending.unshift(P(Date.now(), { name: fd.get("name"), title: fd.get("title"), session: s.name, likes: 0 }));
    return wait({ message: "Projek diterima! Ia akan dipaparkan selepas disemak." });
  },
  like: (id, unlike) => {
    const p = projects.find((x) => x._id === id);
    p.likes = Math.max(0, p.likes + (unlike ? -1 : 1));
    return wait({ likes: p.likes });
  },
  adminLogin: (pw) => (pw === "demo" ? wait({ token: "demo" }) : Promise.reject(new Error("Password salah (demo: demo)"))),
  adminList: (_t, status) => wait(status === "approved" ? visible() : pending),
  adminUpdate: (_t, id, body) => {
    const fromPending = pending.find((p) => p._id === id);
    if (fromPending && body.approved) {
      pending = pending.filter((p) => p._id !== id);
      projects.unshift({ ...fromPending, approved: true });
    }
    const p = projects.find((x) => x._id === id);
    if (p) Object.assign(p, body);
    if (p && body.approved === false) {
      projects = projects.filter((x) => x._id !== id);
      pending.unshift(p);
    }
    return wait(p || fromPending);
  },
  sessionList: () =>
    wait(sessions.map((s) => ({ ...s, projects: [...projects, ...pending].filter((p) => p.session === s.name).length }))),
  sessionCreate: (_t, { name, title }) => {
    name = String(name || "").trim();
    if (!name) return Promise.reject(new Error("Nama sesi diperlukan"));
    if (sessions.some((s) => s.name === name)) return Promise.reject(new Error("Nama sesi sudah wujud"));
    const s = { _id: "s" + Date.now(), name, title: String(title || "").trim(), code: genCode(name), active: true };
    sessions.unshift(s);
    return wait(s);
  },
  sessionUpdate: (_t, id, body) => {
    const s = sessions.find((x) => x._id === id);
    if (typeof body.title === "string") s.title = body.title.trim();
    if (typeof body.active === "boolean") s.active = body.active;
    if (body.regenerate) s.code = genCode(s.name);
    return wait(s);
  },
  sessionDelete: (_t, id) => {
    sessions = sessions.filter((s) => s._id !== id);
    return wait(null);
  },
  adminDelete: (_t, id) => {
    projects = projects.filter((p) => p._id !== id);
    pending = pending.filter((p) => p._id !== id);
    return wait(null);
  },
};
