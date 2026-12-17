import { useState } from "react";
import { api, getLiked, setLiked } from "../api.js";

export default function LikeButton({ project, big = false }) {
  const [likes, setLikes] = useState(project.likes);
  const [liked, setIsLiked] = useState(() => getLiked().has(project._id));
  const [busy, setBusy] = useState(false);

  async function toggle(e) {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    const next = !liked;
    setIsLiked(next);
    setLikes((n) => n + (next ? 1 : -1));
    try {
      const res = await api.like(project._id, !next);
      setLikes(res.likes);
      setLiked(project._id, next);
    } catch {
      setIsLiked(!next);
      setLikes((n) => n + (next ? -1 : 1));
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      className={`like ${liked ? "liked" : ""} ${big ? "like-big" : ""}`}
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
    >
      <span className="heart">{liked ? "♥" : "♡"}</span> {likes}
    </button>
  );
}
