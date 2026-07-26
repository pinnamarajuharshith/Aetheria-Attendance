-- Workflow Automation Schema

-- 1. Workflows (Templates)
CREATE TABLE IF NOT EXISTS workflows (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    trigger_type TEXT DEFAULT 'Manual', -- 'Manual', 'Onboarding', 'Offboarding'
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;

-- Admins can do everything
CREATE POLICY "Admins manage workflows" ON workflows
    FOR ALL
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin'));

-- Everyone can view workflows (optional, maybe restricted to admins?)
-- For now, let's restrict to Admins as this is a builder
CREATE POLICY "Admins view workflows" ON workflows
    FOR SELECT
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin'));


-- 2. Workflow Steps (Template Steps)
CREATE TABLE IF NOT EXISTS workflow_steps (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    workflow_id UUID REFERENCES workflows(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    assigned_role TEXT DEFAULT 'Employee', -- 'Employee', 'Manager', 'Admin'
    step_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE workflow_steps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage workflow steps" ON workflow_steps
    FOR ALL
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin'));

-- 3. Assigned Workflows (Instances) - Optional for now but good to have
CREATE TABLE IF NOT EXISTS assigned_workflows (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    workflow_id UUID REFERENCES workflows(id),
    user_id UUID REFERENCES auth.users(id), -- The employee
    status TEXT DEFAULT 'In Progress', -- 'In Progress', 'Completed'
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE assigned_workflows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage assigned workflows" ON assigned_workflows
    FOR ALL
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin'));

CREATE POLICY "Users view own assigned workflows" ON assigned_workflows
    FOR SELECT
    USING (user_id = auth.uid());

-- 4. Assigned Workflow Tasks (Instance Steps)
CREATE TABLE IF NOT EXISTS assigned_workflow_tasks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    assigned_workflow_id UUID REFERENCES assigned_workflows(id) ON DELETE CASCADE,
    step_id UUID REFERENCES workflow_steps(id),
    status TEXT DEFAULT 'Pending', -- 'Pending', 'Completed'
    completed_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE assigned_workflow_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage assigned tasks" ON assigned_workflow_tasks
    FOR ALL
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'Super Admin'));

CREATE POLICY "Users view/update own assigned tasks" ON assigned_workflow_tasks
    FOR ALL
    USING (EXISTS (
        SELECT 1 FROM assigned_workflows 
        WHERE assigned_workflows.id = assigned_workflow_tasks.assigned_workflow_id 
        AND assigned_workflows.user_id = auth.uid()
    ));
