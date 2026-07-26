
-- Handle existing table with missing columns by explicitly adding them
DO $$
BEGIN
    -- Add uploaded_by if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'uploaded_by') THEN
        ALTER TABLE public.documents ADD COLUMN uploaded_by text;
    END IF;

    -- Add size if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'size') THEN
        ALTER TABLE public.documents ADD COLUMN size text;
    END IF;

    -- Add type if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'type') THEN
        ALTER TABLE public.documents ADD COLUMN type text;
    END IF;
    
    -- Add url if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'url') THEN
         ALTER TABLE public.documents ADD COLUMN url text;
    END IF;

     -- Add name if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'name') THEN
         ALTER TABLE public.documents ADD COLUMN name text;
    END IF;
END $$;

-- Now ensure RLS is enabled
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Re-apply policies (Idempotent: Drop first)
DROP POLICY IF EXISTS "Enable read access for all users" ON public.documents;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.documents;
DROP POLICY IF EXISTS "Enable delete for owners or admins" ON public.documents;

create policy "Enable read access for all users"
    on public.documents for select
    using (true);

create policy "Enable insert for authenticated users"
    on public.documents for insert
    with check (auth.role() = 'authenticated');

create policy "Enable delete for owners or admins"
    on public.documents for delete
    using (auth.uid()::text = uploaded_by or exists (
        select 1 from profiles
        where profiles.id = auth.uid() and profiles.role = 'Super Admin'
    ));
