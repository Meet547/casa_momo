# Casa Momo — Boutique Hotel Website & CMS Studio

A minimalist luxury boutique residence website and full-featured **Text + Image CMS Studio** (`/admin`) built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Lenis**, **GSAP ScrollTrigger**, **Framer Motion**, and **Supabase** (with automatic local JSON storage fallback so it runs immediately out of the box).

---

## Screenshots

### Hero & Connected Loading Reveal
![Casa Momo Hero](docs/screenshots/hero.png)

### Interactive 3D Tunnel Parallax (`Feel at Home. Beautifully.`)
![Tunnel Parallax Section](docs/screenshots/tunnel.png)

### Locations & Adaptive Contrast Navbar
![Locations Section](docs/screenshots/locations.png)

### Terracotta Footer & Scrolling Wordmark
![Terracotta Footer](docs/screenshots/footer.png)

### Owner CMS Studio (`/admin`) — Texts, Media, Apartments, Reviews & Live Preview
![Owner CMS Studio](docs/screenshots/admin-cms.png)

---

## Key Features

- **17 Public Pages + Protected `/admin` CMS Studio:**
  - `/` — Connected font/video loading reveal, Hero video scroll zoom, word-scrubbed Manifesto, Full-Width Interior parallax, 2-column staggered 9-apartment grid, Host Intro (`Hi, I'm Moritz`), interactive 3D Tunnel Parallax with pointer depth & feathered studio cutouts, Cream Belief Statement, Superellipse Rounded Reveal, 3-card staircase `My Philosophy`, `Recent Reviews` marquee, `Locations` arch facade, and monumental `EL PACRE` Terracotta Footer.
  - `/apartments` & `/apartments/[slug]` (all 9 residences: `boutique-n1`–`n4`, `loft-n1`–`n3`, `garden-n1`, `urban-n1`) — Sticky centered title with alternating scroll-over gallery, pulsing `Check Availability ↗` CTA, 14-row specification table, and neighborhood distances.
  - `/book`, `/about`, `/contact`, `/imprint`, `/privacy`, `/terms` + `/api/booking`.
- **Professional-Grade `/admin` Studio:**
  - **Texts & Copy Tab:** Edit all website headlines, manifesto lines, philosophy pillars, review scores, contact info, and social links live.
  - **Hero & Editorial Media + Tunnel Collections:** Client-side WebP compression (`browser-image-compression`), locked aspect ratios, and click-to-set focal points (`object-position`).
  - **Apartments CRUD:** Edit specs, descriptions, cover focal points, and drag-and-drop gallery ordering (`@dnd-kit`).
  - **Reviews & Live Preview:** Manage guest reviews alongside an embedded live route preview `<iframe>` with instant `revalidateTag('hotel-media')` publishing.

---

## Local Setup

```bash
npm install
npm run dev
```

- **Public Site:** `http://localhost:3000`
- **Owner CMS Studio:** `http://localhost:3000/admin` (local studio passcode: `casamomo`)
- **Supabase (Optional):** Copy `.env.example` to `.env.local`, add your Supabase keys, and run `supabase/schema.sql` in your Supabase SQL Editor. Without `.env.local`, all edits persist cleanly to `.data/casa-momo-db.json` and `public/uploads/`.
