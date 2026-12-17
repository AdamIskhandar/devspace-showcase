import mongoose from "mongoose";

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
}

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    slug: { type: String, index: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    session: { type: String, required: true, index: true },
    sessionTitle: { type: String },
    description: { type: String, trim: true, maxlength: 500 },
    learned: { type: String, trim: true, maxlength: 300 },
    tags: { type: [String], default: [] },
    imageUrl: { type: String, required: true },
    liveUrl: { type: String, required: true },
    githubUrl: { type: String },
    likes: { type: Number, default: 0 },
    approved: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

projectSchema.pre("save", function () {
  if (this.isModified("name")) this.slug = slugify(this.name);
});

export default mongoose.model("Project", projectSchema);
