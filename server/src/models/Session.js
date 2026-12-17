import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40, unique: true }, // "DevSpace #3"
    title: { type: String, trim: true, maxlength: 80 },                               // "Intro to APIs"
    code: { type: String, required: true, unique: true, uppercase: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Session", sessionSchema);
