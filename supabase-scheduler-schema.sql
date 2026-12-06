-- BizGrowth Labs - Client Work Scheduler Schema
-- Safe to run inside your EXISTING Supabase project (uses separate scheduler_* tables)
-- Paste into Supabase -> SQL Editor -> New query -> Run

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS scheduler_clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  handle TEXT NOT NULL DEFAULT '',
  contact_name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scheduler_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES scheduler_clients(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('post', 'shoot', 'meeting')),
  title TEXT NOT NULL,
  item_date DATE NOT NULL,
  start_time TEXT DEFAULT '',
  end_time TEXT DEFAULT '',
  platform TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Scheduled',
  drive_link TEXT DEFAULT '',
  caption TEXT DEFAULT '',
  location TEXT DEFAULT '',
  meeting_link TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  client_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sched_clients_slug ON scheduler_clients(slug);
CREATE INDEX IF NOT EXISTS idx_sched_items_client_date ON scheduler_items(client_id, item_date);
