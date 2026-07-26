CREATE TABLE IF NOT EXISTS client_subscriptions (
    id TEXT PRIMARY KEY,
    client_name TEXT NOT NULL,
    license_key TEXT UNIQUE NOT NULL,
    plan_tier TEXT NOT NULL DEFAULT 'Basic',
    max_users INTEGER NOT NULL DEFAULT 50,
    saas_enabled BOOLEAN DEFAULT FALSE,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    expires_at TEXT NULL
);

CREATE TABLE IF NOT EXISTS payslip_templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    logo_url TEXT NULL,
    primary_color TEXT DEFAULT '#000000',
    header_text TEXT NULL,
    footer_text TEXT NULL,
    custom_fields TEXT DEFAULT '[]', -- JSON array of custom fields
    layout_config TEXT DEFAULT '{}', -- JSON object for layout settings
    is_default BOOLEAN DEFAULT FALSE,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Insert Default SMTP and SaaS Gateway settings if they don't exist
INSERT INTO system_settings (key, value) SELECT 'smtp_provider', 'local' WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE key = 'smtp_provider');
INSERT INTO system_settings (key, value) SELECT 'smtp_host', 'localhost' WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE key = 'smtp_host');
INSERT INTO system_settings (key, value) SELECT 'smtp_port', '587' WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE key = 'smtp_port');
INSERT INTO system_settings (key, value) SELECT 'smtp_user', '' WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE key = 'smtp_user');
INSERT INTO system_settings (key, value) SELECT 'smtp_pass', '' WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE key = 'smtp_pass');
INSERT INTO system_settings (key, value) SELECT 'saas_gateway_url', 'http://localhost:3000' WHERE NOT EXISTS (SELECT 1 FROM system_settings WHERE key = 'saas_gateway_url');

-- Insert a default client subscription for the current setup
INSERT INTO client_subscriptions (id, client_name, license_key, plan_tier, max_users, saas_enabled)
SELECT 'sub_default_01', 'Default Aetheria Client', 'AETH-1177DB2BD8CD9C38FC8C567E', 'Enterprise', 500, TRUE
WHERE NOT EXISTS (SELECT 1 FROM client_subscriptions WHERE license_key = 'AETH-1177DB2BD8CD9C38FC8C567E');

-- Insert a default Payslip template
INSERT INTO payslip_templates (id, name, is_default)
SELECT 'pt_default_01', 'Standard Aetheria Template', TRUE
WHERE NOT EXISTS (SELECT 1 FROM payslip_templates WHERE id = 'pt_default_01');
