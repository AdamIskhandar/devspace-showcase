import crypto from "node:crypto";
import Session from "../models/Session.js";

// Huruf dan nombor yang tak mengelirukan (tiada 0/O, 1/I/L)
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function randomCode(length = 6) {
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[crypto.randomInt(ALPHABET.length)];
  return out;
}

// Contoh: "DevSpace #3" -> "DS3-K7QX2M"
export async function generateUniqueCode(name = "") {
  const num = (String(name).match(/\d+/) || [""])[0];
  const prefix = "DS" + num;
  for (let i = 0; i < 10; i++) {
    const code = `${prefix}-${randomCode()}`;
    if (!(await Session.exists({ code }))) return code;
  }
  throw new Error("Gagal jana kod unik, cuba lagi");
}

// Kod lama dari .env masih disokong: SESSION_CODES="REACT1:DevSpace #1,GIT2:DevSpace #2"
function envCodes() {
  const map = new Map();
  for (const pair of (process.env.SESSION_CODES || "").split(",")) {
    const i = pair.indexOf(":");
    if (i > 0) map.set(pair.slice(0, i).trim().toUpperCase(), pair.slice(i + 1).trim());
  }
  return map;
}

// Pulangkan { name, title } untuk kod yang sah dan aktif, atau null
export async function resolveSessionCode(raw) {
  const code = String(raw || "").trim().toUpperCase();
  if (!code) return null;
  const session = await Session.findOne({ code, active: true }).lean();
  if (session) return { name: session.name, title: session.title || "" };
  const fromEnv = envCodes().get(code);
  return fromEnv ? { name: fromEnv, title: "" } : null;
}
