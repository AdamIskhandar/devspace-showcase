// Isi database dengan beberapa projek contoh: npm run seed
import "dotenv/config";
import mongoose from "mongoose";
import Project from "./models/Project.js";

const samples = [
  { name: "Aina", title: "Neon Todo", session: "DevSpace #1", tags: ["react", "css"], likes: 12, featured: true },
  { name: "Hakim", title: "Pomodoro Pal", session: "DevSpace #1", tags: ["react"], likes: 7 },
  { name: "Mei Ling", title: "Kopi Counter", session: "DevSpace #1", tags: ["react", "localstorage"], likes: 4 },
];

await mongoose.connect(process.env.MONGODB_URI);
for (const s of samples) {
  await Project.create({
    ...s,
    description: "Projek contoh untuk menguji galeri.",
    learned: "useState dan props!",
    imageUrl: `https://placehold.co/1200x750/0b0b10/b6ff3b?text=${encodeURIComponent(s.title)}`,
    liveUrl: "https://react.dev",
    approved: true,
  });
}
console.log(`✅ ${samples.length} projek contoh ditambah`);
await mongoose.disconnect();
