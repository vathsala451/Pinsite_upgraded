# Pinsite

Pinsite turns a Google Maps business listing into a structured, category-specific website using real Google Places API (New) data and AI copy grounded strictly in verified facts.

## Tech Stack

- **Framework:** Next.js 15 (App Router), TypeScript (strict), Tailwind CSS, `lucide-react`, Framer Motion
- **Database:** SQLite via Drizzle ORM (`better-sqlite3`, stored in `./data/pinsite.db`)
- **Places Data:** Official Google Places API (New) (`places.googleapis.com`)
- **AI Copy:** OpenAI SDK (`openai`) supporting `OPENAI_API_KEY` or Gemini's OpenAI-compatible endpoint (`GEMINI_API_KEY`) with Zod validation and single automatic retry

## Environment Variables

Copy `.env.example` to `.env` (never commit `.env`):

```env
GOOGLE_PLACES_API_KEY=
NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
NEXT_PUBLIC_APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
AUTH_SECRET=
PINSITE_MAX_SITES_PER_USER=3
PINSITE_MAX_GENERATIONS_PER_DAY=5
```

Startup logs report whether each key is loaded without printing secret values. Check integration readiness at `GET /api/health`.

## Google Sign-In

Pinsite requires a Google account to build and edit sites. Published sites (`/s/<slug>`) stay public.

1. In [Google Cloud Console](https://console.cloud.google.com/) go to **APIs & Services → OAuth consent screen** and configure it (External is fine for testing).
2. Go to **Credentials → Create credentials → OAuth client ID → Web application**.
3. Add this **Authorized redirect URI** (it must match `NEXT_PUBLIC_APP_URL` exactly):
   - local: `http://localhost:3000/api/auth/google/callback`
   - production: `https://your-domain.com/api/auth/google/callback`
4. Put the client ID and secret in `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`.
5. Set `NEXT_PUBLIC_APP_URL` to your real address. When it starts with `https://`, session cookies are marked `Secure`.

How it works: sign-in uses the OAuth authorization-code flow; the app stores a signed, HTTP-only session cookie (30 days). Sites belong to the user who generated them — other users get a 404 for them in the editor and API. Every API except `/api/health` and the public site routes requires sign-in.

**Usage limits (free plan, per user):** `PINSITE_MAX_SITES_PER_USER` (default 3) and `PINSITE_MAX_GENERATIONS_PER_DAY` (default 5, rolling 24h). Hitting a limit returns HTTP 429 with a clear message; deleting a site frees a slot.

**Upgrading an existing database:** new columns (`user_id`, `template`) are added automatically on start. Sites created before sign-in existed are adopted by the **first** Google account that signs in; on a shared deployment, sign in once yourself before inviting others.

## Templates

Nine templates sit on top of your Google data: Modern Cafe, Heritage Stay, Atelier Beauty, ClearCare Clinic, Iron Pulse, FixIt Pro, Curate Store, Meridian Firm and Local Pro.

- Preview any of them without signing in at `/templates/<id>` (e.g. `/templates/iron-pulse`), or pick one on the landing page before **Build my site**.
- In the editor, the **Templates** tab previews a template on your real site and only saves when you click **Apply template**. **Classic** returns to the original category layout.
- Photos, copy, hours and reviews are kept when switching.
- **5 themes per category (45 total).** Every template has its own look plus four alternatives with different colours, fonts, corner styles, light/dark mode and hero layout (full-photo, centred, split). Browse them at `/templates/<id>?theme=<theme-id>` or pick one in the editor's **Templates** tab. Theme definitions live in `lib/templates/themes.ts`.
- Edit every section's wording. In the editor each section has a **Section text** block (small label, title, intro; the Contact section also has the button label and footer tagline). Empty fields use the defaults. Titles work on the classic layouts too; labels and intros appear on template layouts. Photos can be uploaded for the hero, about, gallery and each menu/room/service item. Hours, location and Google reviews stay synced from Google (reviews can only be selected, never rewritten).
- **Optional WhatsApp button (Stage 1).** OFF by default. In the Contact section of the editor, owners can enable **Show WhatsApp button**, choose a country code (defaulting to the business's international phone country), enter a WhatsApp number (or click **Use my business phone**), and customize the pre-filled click-to-chat message (`https://wa.me/<digits>?text=<encoded>`). Requires no API key or environment variable.
- **Map, Directions & optional Street View (Stage 2).** Published sites use the official Google Maps Embed API (`NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`) with `place_id`, lazy loading, reserved height, and Google attribution. If the embed key is missing or fails to load, an honest address + **Open in Google Maps** + **Directions** fallback card renders instead. **Directions** buttons link to `https://www.google.com/maps/dir/?api=1&destination=...&destination_place_id=...` for mobile Maps app navigation. Street View embeds are OFF by default and can be enabled in the editor's **Location** section when coordinates are available.
- **Enquiry form & Dashboard Inbox (Stage 3).** OFF by default. Owners can toggle **Show enquiry form** in the editor's **Contact** section. Submissions are validated with Zod, protected against bots/spam (honeypot, minimum submit delay, link/repeated-text filters, per-IP and per-site rate caps), stored in the `enquiries` table (accessible only to the owning user at `/enquiries`), and emailed via **Resend** (`RESEND_API_KEY`, `ENQUIRY_FROM_EMAIL`) to the owner's verified Google account email with retry + exponential backoff and `Reply-To` set to the visitor email. See `/privacy` for the plain-language draft notice.
- **App UI Languages (Stage 4A).** Pinsite's own app interface (landing page, sign-in, dashboard, enquiries inbox, settings, generation flow, editor shell, and privacy draft) supports **English** (`en`, default), **Kannada** (`kn`), **Hindi** (`hi`), **Tamil** (`ta`), and **Telugu** (`te`) via `next-intl` without altering English URLs. Language choice is persisted in the `pinsite_locale` cookie and on signed-in `users.preferred_locale`. `Noto Sans Kannada`, `Noto Sans Devanagari`, `Noto Sans Tamil`, and `Noto Sans Telugu` are loaded conditionally only when their respective locale is active. Translation review status is tracked in `i18n/translation-review-status.json`.
- **Multi-language Customer Websites (Stage 4B).** In the editor's **Languages** tab, site owners can enable additional languages per site (`kn` Kannada, `hi` Hindi, `ta` Tamil, `te` Telugu), run AI translation on owner-controlled copy only (business name, address, Google reviews, ratings, photo credits, and dish/brand names stay untouched), edit every translated field labelled `"AI translation: review before publishing"`, and opt in to local numerals. Unreviewed languages cannot publish at `/s/{slug}/{lang}` until marked reviewed, and source edits mark existing translations `"Out of date"`. AI translation calls count toward the user's daily generation/translation allowance (`PINSITE_MAX_GENERATIONS_PER_DAY`) and are logged without secrets. Published language routes include `<html lang>`, `hreflang` alternates, per-language SEO metadata, sitemap entries, a site language switcher, and automatic Noto script font fallbacks.
- Definitions live in `lib/templates/registry.ts`; layouts in `components/site/templates/`.

## Creating and Restricting Google API Keys

### 1. `GOOGLE_PLACES_API_KEY` (Server-side only)
1. In Google Cloud Console, enable **Places API (New)** and attach an active billing account.
2. Create an API key under **APIs & Services → Credentials**.
3. Restrict the key under **API restrictions** to **Places API (New)** only.
4. Keep `GOOGLE_PLACES_API_KEY` strictly server-side (all photo fetches are proxied via `/api/photo`). If you restrict by IP, allow your server's outbound IP (do not use HTTP referrer restrictions for server-side routes).
5. Verify the key before running the app:
   ```bash
   node --experimental-strip-types scripts/verify-places.ts
   ```

### 2. `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY` (Browser-visible, restricted)
1. Enable **Maps Embed API** in Google Cloud Console and create a **separate** API key (never reuse `GOOGLE_PLACES_API_KEY`).
2. Restrict it by **HTTP referrers** (e.g. `http://localhost:3000/*` and `https://your-service.onrender.com/*`) and under **API restrictions** to **Maps Embed API** only.
3. Add it to `.env` locally and Render's Environment tab as `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY`. If omitted, Pinsite logs a single server-side warning and shows a clean fallback card with the address and Google Maps links.

### 3. `RESEND_API_KEY` & `ENQUIRY_FROM_EMAIL` (Server-side only)
1. Create a Resend account, verify your sending domain (add the DNS records shown by Resend), and create an API key.
2. Add `RESEND_API_KEY` and `ENQUIRY_FROM_EMAIL` (for example `Pinsite Enquiries <enquiries@your-verified-domain.com>`) to `.env` locally and Render's Environment tab.
3. Enquiries are always stored in the database first and retried on transient email errors so leads are never lost. Emails are sent exclusively to the website owner's verified Google account email with the visitor set as `Reply-To`.

## Places Field Mask & Higher-SKU Billing Fields

All Place Details fields are centralized in `lib/places/config.ts` (`PLACE_DETAILS_FIELDS`) so you can trim fields easily:

- **Essentials:** `id`, `formattedAddress`, `shortFormattedAddress`, `location`, `types`, `photos`
- **Pro:** `displayName`, `primaryType`, `primaryTypeDisplayName`, `googleMapsUri`
- **Enterprise:** `nationalPhoneNumber`, `internationalPhoneNumber`, `websiteUri`, `regularOpeningHours`, `rating`, `userRatingCount`, `priceLevel`
- **Enterprise + Atmosphere (higher SKU):** `reviews`, `editorialSummary`, `outdoorSeating`, `servesBreakfast`, `servesBrunch`, `servesLunch`, `servesDinner`, `servesCoffee`, `takeout`, `delivery`, `dineIn`, `reservable`, `allowsDogs`, `goodForChildren`, `goodForGroups`, `parkingOptions`, `accessibilityOptions`

Details are cached in SQLite (`places` table) for ~24 hours keyed by `place_id`.

## Running Locally

```bash
npm install
npm test
npm run typecheck
npm run lint
npm run build
npm run start
```

Open `http://localhost:3000`.

## Deployment

Pinsite uses **SQLite** (`pinsite.db`) and local disk photo uploads (`uploads/`) inside `PINSITE_DATA_DIR` (default `./data`). Deploy it to any Node.js or Docker host that supports a **persistent disk/volume** (serverless hosts without a persistent filesystem will reset SQLite and uploaded images between deployments):

### Option 1: Docker / VPS / Coolify
```bash
docker build -t pinsite .
docker run -d -p 3000:3000 \
  -v pinsite_data:/data \
  -e PINSITE_DATA_DIR=/data \
  -e GOOGLE_PLACES_API_KEY=your_places_key \
  -e GEMINI_API_KEY=your_gemini_key \
  -e GEMINI_MODEL=gemini-3.5-flash-lite \
  -e NEXT_PUBLIC_APP_URL=https://your-domain.com \
  pinsite
```

### Option 2: Render (using `render.yaml`)
1. Push this repository to GitHub/GitLab.
2. In Render, choose **New + -> Blueprint** and select the repo (`render.yaml` configures a Node service with a 1 GB persistent disk at `/var/data` and `healthCheckPath: /api/health`).
3. Set `GOOGLE_PLACES_API_KEY`, `GEMINI_API_KEY`, and `NEXT_PUBLIC_APP_URL` (`https://your-service.onrender.com`) in Render environment variables.

### Option 3: Railway / Fly.io
- Attach a persistent volume mounted at `/data`, set `PINSITE_DATA_DIR=/data`, set `NEXT_PUBLIC_APP_URL` to your deployed HTTPS URL, and provide `GOOGLE_PLACES_API_KEY` + `GEMINI_API_KEY` (or `OPENAI_API_KEY`).

## What Is Real / What Is Not Built Yet

**What is real:**
- Google Maps URL & text resolution (`POST /api/resolve`) with server-side short-link redirect following (`maps.app.goo.gl`, `goo.gl/maps`)
- Official Google Places API (New) details + ~24h SQLite cache (`GET /api/places/[placeId]`) and `/api/photo` server proxy
- Owner photo uploads (`POST/DELETE /api/sites/[id]/photos`, served via `/api/uploads/[siteId]/[filename]`) for Hero and Gallery sections
- AI `WebsiteConfig` generation (`POST /api/generate`) validated by Zod with evidence-backed highlights and `needsOwnerInput`
- Live progress polling (`/generate/[jobId]`), full-screen editor (`/editor/[siteId]`) with autosave & 30-step undo/redo, dashboard (`/sites`), and SSR published pages (`/s/[slug]`) with `LocalBusiness` JSON-LD, `robots.txt`, and `sitemap.xml`
- Category website layouts (`restaurant_cafe`, `hotel_stay`, `salon_spa`, `clinic`, `gym`, `home_services`, `retail`, `generic`) rendered strictly from real data

**What is not built yet (intentionally out of scope in v1):**
- User accounts / authentication (`Sign in`)
- Billing / payments (pricing tiers on landing page are preview only)
- Custom domains (published sites live at `{NEXT_PUBLIC_APP_URL}/s/{slug}`)
- Analytics dashboard, SEO assistant, lead-capture forms backend, team workspaces
