// Badge dikira daripada projek seorang peserta
export function computeBadges(projects) {
  const badges = [];
  const sessions = new Set(projects.map((p) => p.session));
  const totalLikes = projects.reduce((n, p) => n + p.likes, 0);

  if (projects.length >= 1) badges.push({ id: "first-deploy", label: "First Deploy", icon: "🚀" });
  if (sessions.size >= 3) badges.push({ id: "three-sessions", label: "3 Sessions Done", icon: "🧩" });
  if (projects.length >= 5) badges.push({ id: "builder", label: "Serial Builder", icon: "🛠️" });
  if (totalLikes >= 20) badges.push({ id: "crowd-fav", label: "Crowd Favourite", icon: "🔥" });
  if (projects.some((p) => p.featured))
    badges.push({ id: "project-of-session", label: "Project of the Session", icon: "🏆" });
  return badges;
}
