# BizGrowth Labs – Client Work Scheduler (GitHub + Vercel + Supabase)

## Quick 3-Step Deploy (Reuse Your Existing Supabase!)
1. **Supabase:** Open your existing Supabase project → **SQL Editor** → **New query** → paste `supabase-scheduler-schema.sql` → click **Run** (creates separate `scheduler_clients` & `scheduler_items` tables—zero conflict with your Reels tracker!).
2. **GitHub:** Create a new repo (e.g. `bizgrowth-scheduler`) → upload `index.html`, `package.json`, `vercel.json`, `supabase-scheduler-schema.sql`, and the **`api`** folder (`api/_supabase.js`, `api/admin.js`, `api/client.js`).
3. **Vercel:** Import `bizgrowth-scheduler` (**Framework Preset: Other**) → add the same 3 Environment Variables (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSCODE=07052006`) → click **Deploy** → optionally add a free subdomain like `schedule.bizgrowthlabs.in` under **Settings → Domains**.
