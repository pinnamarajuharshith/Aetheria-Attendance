
-- 1. Create Storage Buckets if they don't exist
insert into storage.buckets (id, name, public)
values ('documents', 'documents', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('announcements', 'announcements', true)
on conflict (id) do nothing;

-- 2. Allow Public Access to these buckets (Simplify for demo)
-- DROP existing policies to reset
drop policy if exists "Public Access Documents" on storage.objects;
drop policy if exists "Authenticated Upload Documents" on storage.objects;

-- Create ALL access policy for simplicity in this demo environment
create policy "Public Access Documents"
  on storage.objects for select
  using ( bucket_id in ('documents', 'avatars', 'announcements') );

create policy "Authenticated Upload Documents"
  on storage.objects for insert
  with check ( bucket_id in ('documents', 'avatars', 'announcements') );

create policy "Authenticated Update Documents"
  on storage.objects for update
  with check ( bucket_id in ('documents', 'avatars', 'announcements') );

create policy "Authenticated Delete Documents"
  on storage.objects for delete
  using ( bucket_id in ('documents', 'avatars', 'announcements') );

-- 3. Fix Calendar Table Schema if needed (Ensure 'date' column exists or matches query)
-- The error was: calendar_events?select=*&date=gte... (suggests frontend sends 'date')
-- Let's ensure the table has a 'date' column or frontend uses the right one.
-- Based on previous schema, it might be 'start_time'. Let's unify.

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'calendar_events' AND column_name = 'date') THEN
        ALTER TABLE calendar_events ADD COLUMN date DATE;
        -- Attempt to backfill date from start_time if it exists
        -- UPDATE calendar_events SET date = start_time::DATE;
    END IF;
END $$;
