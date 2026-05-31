# Grammar Tutor Starter

This is a minimal, working baseline you can run **today**:

- **Supabase** schema with RLS: `supabase/schema.sql`
- **Next.js 14** web app (App Router) with auth (magic link) + Learn/Practice + tiny CMS gate
- **Expo** mobile app with auth + offline JSON fallback + attempt sync (when online)

## Quick Start

### 1) Supabase
1. Create a new project at supabase.com
2. In the dashboard → SQL Editor → paste/run `supabase/schema.sql`

### 2) Web
```bash
cd apps/web
cp .env.example .env.local
# fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm install
npm run dev
```
Open http://localhost:3000

### 3) Mobile
```bash
cd apps/mobile
# set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in app.config.js or env
npm install
npx expo start
```
Open on iOS/Android simulator or Expo Go.

## Modes
- **Hybrid (default)**: uses Supabase if available, else falls back to JSON.
- **Cloud-first**: set `NEXT_PUBLIC_CONTENT_MODE=cloud` in `apps/web/.env.local` to only use Supabase.

Enjoy!
