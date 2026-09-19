/*
# Create tasks table (single-tenant, no auth)

1. New Tables
- `tasks`
- `id` (uuid, primary key)
- `title` (text, not null) — the task name
- `description` (text, nullable) — optional longer description
- `priority` (text, not null, default 'medium') — low, medium, or high
- `completed` (boolean, default false) — whether the task is done
- `due_date` (date, nullable) — optional deadline
- `created_at` (timestamptz, default now()) — creation timestamp
- `updated_at` (timestamptz, default now()) — last modification timestamp

2. Security
- Enable RLS on `tasks`.
- Allow anon + authenticated full CRUD because the data is intentionally shared/public (single-tenant app, no sign-in).
*/

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  completed boolean NOT NULL DEFAULT false,
  due_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_tasks" ON tasks;
CREATE POLICY "anon_select_tasks" ON tasks FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_tasks" ON tasks;
CREATE POLICY "anon_insert_tasks" ON tasks FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_tasks" ON tasks;
CREATE POLICY "anon_update_tasks" ON tasks FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_tasks" ON tasks;
CREATE POLICY "anon_delete_tasks" ON tasks FOR DELETE
  TO anon, authenticated USING (true);

-- Index for sorting by creation time
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks (created_at DESC);
