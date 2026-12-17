# DevSpace Showcase

Laman galeri untuk peserta DevSpace (Pixora Society) hantar dan tunjuk projek mereka.

- **Frontend:** React + Vite + React Router (`client/`)
- **Backend:** Node.js + Express (`server/`)
- **Database:** MongoDB (Atlas)
- **Gambar:** Cloudinary (atau folder `uploads/` semasa development)

## Ciri-ciri

| Halaman | Fungsi |
|---|---|
| `/` | Hero, statistik, spotlight dan projek terbaru |
| `/projects` | Galeri: cari, tapis ikut sesi dan tag, susun ikut terbaru atau paling disukai |
| `/p/:id` | Detail projek: preview live dalam iframe, screenshot, "what I learned", butang like |
| `/u/:slug` | Profil coder: badge, perjalanan sesi, semua projek |
| `/submit` | Borang hantar projek (kod sesi, link live, screenshot/GIF) |
| `/admin` | Login admin, luluskan, sembunyikan, feature (🏆) atau padam projek |

Peserta **tak perlu login**. Mereka masukkan **kod sesi** yang fasilitator beri, dan kod itu menentukan sesi projek. Semua projek masuk sebagai *pending* dan hanya dipaparkan selepas admin luluskan.

### Kod sesi

Di `/admin`, buka tab **sessions**:
1. Isi nama sesi (contoh `DevSpace #3`) dan tajuk (contoh `Intro to APIs`, pilihan).
2. Tekan **⚡ generate code**. Kod rawak dijana, contohnya `DS3-K7QX2M` (tiada huruf mengelirukan seperti 0/O atau 1/I).
3. Tekan kod untuk salin, kemudian kongsi dengan peserta dalam kelas.

Untuk setiap sesi anda boleh ubah tajuk, **close** (kod tak boleh diguna lagi), **reopen**, jana **kod baru** jika kod bocor, atau padam sesi. Projek yang sudah dihantar tidak terjejas. Tajuk sesi dipaparkan di penapis galeri dan halaman projek.

Badge dikira automatik: 🚀 First Deploy, 🧩 3 Sessions Done, 🛠️ Serial Builder (5 projek), 🔥 Crowd Favourite (20 like), 🏆 Project of the Session (di-feature admin).

## Jalankan di komputer sendiri

Perlu Node.js 20 atau lebih baru.

### 1. Database
1. Daftar di [MongoDB Atlas](https://www.mongodb.com/atlas) dan cipta cluster percuma.
2. *Database Access*: cipta user dan password.
3. *Network Access*: benarkan IP anda (atau `0.0.0.0/0` untuk mula-mula).
4. *Connect → Drivers*: salin connection string.

### 2. Backend
```bash
cd server
npm install
cp .env.example .env     # isi MONGODB_URI, ADMIN_PASSWORD, JWT_SECRET
npm run seed             # pilihan: tambah 3 projek contoh
npm run dev              # http://localhost:4000
```
Kemudian login di `/admin` dan jana kod sesi di tab **sessions**.

### 3. Frontend
```bash
cd client
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:4000
npm run dev              # http://localhost:5173
```

Nak tengok UI tanpa backend? Set `VITE_DEMO=true` dalam `client/.env`. Laman akan guna data contoh (kod sesi demo `DS2-PH4RTN`, password admin demo `demo`).

## Deploy

**Server sendiri dengan Caddy:** ikut [deploy/DEPLOY.md](deploy/DEPLOY.md) (Caddyfile, servis systemd dan skrip kemas kini sudah disediakan).

**Atau perkhidmatan awan:**

| Bahagian | Cadangan | Tetapan |
|---|---|---|
| Database | MongoDB Atlas | Connection string ke `MONGODB_URI` |
| Gambar | Cloudinary | Isi `CLOUDINARY_*` dalam env backend. **Wajib** untuk production, sebab folder `uploads/` hilang setiap kali server Render/Railway restart. |
| Backend | Render atau Railway | Root `server`, build `npm install`, start `npm start`. Set semua env, dan `CLIENT_URL` = URL Vercel anda. |
| Frontend | Vercel | Root `client`, framework Vite. Set `VITE_API_URL` = URL backend. `vercel.json` sudah ada untuk routing. |

## API

| Method | Route | Akses |
|---|---|---|
| GET | `/api/projects?session=&tag=&q=&sort=new\|popular` | awam |
| GET | `/api/projects/meta` | awam |
| GET | `/api/projects/:id` | awam |
| POST | `/api/projects` (multipart: `code, name, title, liveUrl, githubUrl, description, learned, tags, image`) | awam, perlu kod sesi |
| POST | `/api/projects/:id/like` (`{ "unlike": true }` untuk tarik balik) | awam |
| GET | `/api/users/:slug` | awam |
| POST | `/api/admin/login` (`{ "password" }`) | awam |
| GET | `/api/admin/projects?status=pending\|approved` | admin |
| PATCH | `/api/admin/projects/:id` (`{ approved, featured }`) | admin |
| DELETE | `/api/admin/projects/:id` | admin |
| GET | `/api/admin/sessions` | admin |
| POST | `/api/admin/sessions` (`{ name, title }`, kod dijana automatik) | admin |
| PATCH | `/api/admin/sessions/:id` (`{ title, active, regenerate }`) | admin |
| DELETE | `/api/admin/sessions/:id` | admin |

## Keselamatan

- Kod sesi dan password admin disemak di backend.
- Rate limit: 10 penghantaran sejam, 30 like seminit, 10 cubaan login setiap 15 minit (per IP).
- Hanya JPG, PNG, GIF dan WEBP bawah 5 MB diterima.
- Like dihadkan satu per peranti melalui localStorage. Ia boleh dilangkau, tapi cukup untuk komuniti kecil.
- Tukar `ADMIN_PASSWORD` dan `JWT_SECRET` kepada nilai rawak yang panjang sebelum deploy.

## Struktur

```
server/src/
  index.js            Express app, sambungan MongoDB
  models/Project.js   Schema Mongoose
  routes/             projects, users, admin
  models/Session.js   Sesi: nama, tajuk, kod, aktif
  lib/                upload (Cloudinary/lokal), badges, jana & semak kod sesi
  middleware/auth.js  Semak token admin
client/src/
  api.js              Semua panggilan API + localStorage like
  demo.js             Data contoh untuk VITE_DEMO
  pages/              Home, Gallery, ProjectPage, Profile, Submit, Admin, NotFound
  components/         Navbar, Footer, ProjectCard, LikeButton, Cover, Terminal, States
  styles.css          Tema gelap "vibe coder"
```
