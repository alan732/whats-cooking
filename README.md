# What's Cooking?
Good food. Small budget. Any kitchen.

## Run
```bash
npm install
cp .env.example .env.local     # optional; the app works fully in demo mode without keys
npm run dev                    # http://localhost:3000
npm run typecheck && npm test && npm run build
```

## Modes
- **Demo (default):** 26 curated recipes, all data in localStorage. No keys needed.
- **AI:** set `GEMINI_API_KEY` (server-side only). Enables recipe generation and photo ingredient detection. Output is validated with zod and rejected if it breaks your diet, allergies or equipment. Without a key the UI says AI is unavailable.
- **Accounts + backup:** set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, run `supabase/schema.sql` in the SQL editor. Backup/restore is manual (last upload wins). Account deletion also needs `SUPABASE_SERVICE_ROLE_KEY` (server-only).

## Deploy (Vercel)
1. Push to GitHub, import the repo in Vercel (framework: Next.js, no config needed).
2. Add the env vars you use under Project > Settings > Environment Variables. Never prefix secrets with `NEXT_PUBLIC_`.
3. Deploy. In Supabase, add your Vercel URL under Auth > URL Configuration.

## Photos
Drop images at `public/recipes/<recipe-id>.jpg` (ids in `src/data/recipes.ts`). Missing images fall back to a placeholder.

## Known limits
Prices are rough estimates. Hindi/Gujarati translate ingredient names only and need native review. Reminder preferences are stored but not delivered. The AI rate limiter is in-memory (per instance).
