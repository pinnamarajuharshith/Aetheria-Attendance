/**
 * Self-resetting client-side mock backend for the Aetheria Attendance Demo.
 * - Zero live backend, zero secrets, zero external AI API calls.
 * - All edits stay isolated inside the visitor's browser localStorage.
 * - Everything automatically resets back to the pristine original seed:
 *     1. Immediately when the user logs out, OR
 *     2. Automatically after 10 minutes of an active demo session, OR
 *     3. When clicking "Reset Now" in the floating demo banner.
 */

export const DEMO_ADMIN_EMAIL = 'demo.admin@example.com';
export const DEMO_ADMIN_PASS = 'DemoAdmin#2026';
export const DEMO_USER_EMAIL = 'demo.user@example.com';
export const DEMO_USER_PASS = 'DemoUser#2026';

const DEMO_DB_KEY = 'aetheria_demo_db_v1';
const DEMO_SESSION_START_KEY = 'aetheria_demo_started_at';
export const DEMO_RESET_MS = 10 * 60 * 1000; // 10 minutes

const APP_USER_KEYS = [
  'currentUser',
  'mock_supabase_user',
  '2fa_verified',
  'offlineQueue',
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isoDaysAgo(days: number, hour = 9, minute = 15): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function dateStrDaysAgo(days: number): string {
  return isoDaysAgo(days).slice(0, 10);
}

function createSeedDb(): Record<string, any[]> {
  return {
    company_keys: [
      {
        id: 'demo-key-1',
        key_value: 'DEMO-ACME-2026',
        company_name: 'Acme Demo Corp',
        is_active: true,
        expires_at: '2099-12-31T23:59:59.000Z',
        created_at: isoDaysAgo(30),
      },
    ],
    system_settings: [
      {
        id: '1',
        company_name: 'Acme Demo Corp',
        company_logo: '',
        maintenance_mode: false,
        saas_gateway_url: 'https://demo.example.com',
        geofence_enabled: true,
        default_radius_meters: 250,
        updated_at: isoDaysAgo(1),
      },
    ],
    work_locations: [
      {
        id: 'loc-1',
        name: 'HQ Campus (Demo)',
        latitude: 17.4835,
        longitude: 78.3708,
        radius: 250,
        address: 'Demo Tech Park, Hyderabad',
        created_at: isoDaysAgo(30),
      },
      {
        id: 'loc-2',
        name: 'Bengaluru Branch (Demo)',
        latitude: 12.9716,
        longitude: 77.5946,
        radius: 200,
        address: 'MG Road Hub, Bengaluru',
        created_at: isoDaysAgo(20),
      },
    ],
    shifts: [
      { id: 'S1', name: 'Morning (9-6)', start_time: '09:00', end_time: '18:00', grace_minutes: 15 },
      { id: 'S2', name: 'Evening (2-11)', start_time: '14:00', end_time: '23:00', grace_minutes: 15 },
      { id: 'S3', name: 'Night (10-7)', start_time: '22:00', end_time: '07:00', grace_minutes: 15 },
    ],
    teams: [
      { id: 'team-1', name: 'Engineering', manager_name: 'Demo Admin', created_at: isoDaysAgo(30) },
      { id: 'team-2', name: 'Operations', manager_name: 'Ishaan Reddy', created_at: isoDaysAgo(30) },
      { id: 'team-3', name: 'Sales', manager_name: 'Vihaan Kumar', created_at: isoDaysAgo(30) },
      { id: 'team-4', name: 'HR', manager_name: 'Diya Sharma', created_at: isoDaysAgo(30) },
    ],
    roles: [
      { id: 'role-1', name: 'Super Admin', permissions: ['all'] },
      { id: 'role-2', name: 'Master Admin', permissions: ['all'] },
      { id: 'role-3', name: 'Company Admin', permissions: ['users', 'attendance', 'payroll', 'settings'] },
      { id: 'role-4', name: 'Admin', permissions: ['users', 'attendance', 'payroll', 'reports'] },
      { id: 'role-5', name: 'HR', permissions: ['users', 'leaves', 'payroll'] },
      { id: 'role-6', name: 'Manager', permissions: ['team', 'attendance', 'leaves'] },
      { id: 'role-7', name: 'Employee', permissions: ['self'] },
    ],
    profiles: [
      {
        id: 'u-demo-admin',
        name: 'Demo Admin',
        email: DEMO_ADMIN_EMAIL,
        password: DEMO_ADMIN_PASS,
        role: 'Admin',
        company: 'Acme Demo Corp',
        company_key_id: 'demo-key-1',
        department: 'Engineering',
        team_id: 'team-1',
        phone: '+91 90000 00001',
        avatar: 'https://ui-avatars.com/api/?name=Demo+Admin&background=6366f1&color=fff',
        approval_status: 'Approved',
        approvalStatus: 'Approved',
        is_face_registered: true,
        is_2fa_verified: false,
        salary: 120000,
        shift_id: 'S1',
        office_location: 'loc-1',
        weekly_offs: ['Sun'],
        created_at: isoDaysAgo(30),
      },
      {
        id: 'u-demo-user',
        name: 'Demo User',
        email: DEMO_USER_EMAIL,
        password: DEMO_USER_PASS,
        role: 'Employee',
        company: 'Acme Demo Corp',
        company_key_id: 'demo-key-1',
        department: 'Engineering',
        team_id: 'team-1',
        phone: '+91 90000 00002',
        avatar: 'https://ui-avatars.com/api/?name=Demo+User&background=10b981&color=fff',
        approval_status: 'Approved',
        approvalStatus: 'Approved',
        is_face_registered: true,
        is_2fa_verified: false,
        salary: 65000,
        shift_id: 'S1',
        office_location: 'loc-1',
        weekly_offs: ['Sun'],
        created_at: isoDaysAgo(25),
      },
      {
        id: 'u-e001',
        name: 'Aarav Patel',
        email: 'aarav.patel@example.com',
        password: 'DemoStaff#2026',
        role: 'Employee',
        company: 'Acme Demo Corp',
        company_key_id: 'demo-key-1',
        department: 'Engineering',
        team_id: 'team-1',
        phone: '+91 90000 10001',
        avatar: 'https://ui-avatars.com/api/?name=Aarav+Patel&background=0ea5e9&color=fff',
        approval_status: 'Approved',
        approvalStatus: 'Approved',
        is_face_registered: true,
        salary: 72000,
        shift_id: 'S1',
        office_location: 'loc-1',
        weekly_offs: ['Sun'],
        created_at: isoDaysAgo(24),
      },
      {
        id: 'u-e002',
        name: 'Diya Sharma',
        email: 'diya.sharma@example.com',
        password: 'DemoStaff#2026',
        role: 'HR',
        company: 'Acme Demo Corp',
        company_key_id: 'demo-key-1',
        department: 'HR',
        team_id: 'team-4',
        phone: '+91 90000 10002',
        avatar: 'https://ui-avatars.com/api/?name=Diya+Sharma&background=ec4899&color=fff',
        approval_status: 'Approved',
        approvalStatus: 'Approved',
        is_face_registered: true,
        salary: 80000,
        shift_id: 'S1',
        office_location: 'loc-1',
        weekly_offs: ['Sun'],
        created_at: isoDaysAgo(22),
      },
      {
        id: 'u-e003',
        name: 'Rohan Mehta',
        email: 'rohan.mehta@example.com',
        password: 'DemoStaff#2026',
        role: 'Employee',
        company: 'Acme Demo Corp',
        company_key_id: 'demo-key-1',
        department: 'Engineering',
        team_id: 'team-1',
        phone: '+91 90000 10003',
        avatar: 'https://ui-avatars.com/api/?name=Rohan+Mehta&background=f59e0b&color=fff',
        approval_status: 'Approved',
        approvalStatus: 'Approved',
        is_face_registered: true,
        salary: 68000,
        shift_id: 'S1',
        office_location: 'loc-2',
        weekly_offs: ['Sun'],
        created_at: isoDaysAgo(20),
      },
      {
        id: 'u-e004',
        name: 'Ishaan Reddy',
        email: 'ishaan.reddy@example.com',
        password: 'DemoStaff#2026',
        role: 'Manager',
        company: 'Acme Demo Corp',
        company_key_id: 'demo-key-1',
        department: 'Operations',
        team_id: 'team-2',
        phone: '+91 90000 10004',
        avatar: 'https://ui-avatars.com/api/?name=Ishaan+Reddy&background=8b5cf6&color=fff',
        approval_status: 'Approved',
        approvalStatus: 'Approved',
        is_face_registered: true,
        salary: 95000,
        shift_id: 'S1',
        office_location: 'loc-1',
        weekly_offs: ['Sun'],
        created_at: isoDaysAgo(18),
      },
      {
        id: 'u-e005',
        name: 'Ananya Gupta',
        email: 'ananya.gupta@example.com',
        password: 'DemoStaff#2026',
        role: 'Employee',
        company: 'Acme Demo Corp',
        company_key_id: 'demo-key-1',
        department: 'Sales',
        team_id: 'team-3',
        phone: '+91 90000 10005',
        avatar: 'https://ui-avatars.com/api/?name=Ananya+Gupta&background=14b8a6&color=fff',
        approval_status: 'Approved',
        approvalStatus: 'Approved',
        is_face_registered: true,
        salary: 62000,
        shift_id: 'S2',
        office_location: 'loc-2',
        weekly_offs: ['Sun'],
        created_at: isoDaysAgo(15),
      },
    ],
    attendance: [
      {
        id: 'att-1',
        user_id: 'u-e001',
        user_email: 'aarav.patel@example.com',
        employee_name: 'Aarav Patel',
        date: dateStrDaysAgo(0),
        status: 'Present',
        check_in: isoDaysAgo(0, 9, 4),
        check_out: null,
        location: 'HQ Campus (Demo)',
        created_at: isoDaysAgo(0, 9, 4),
      },
      {
        id: 'att-2',
        user_id: 'u-e003',
        user_email: 'rohan.mehta@example.com',
        employee_name: 'Rohan Mehta',
        date: dateStrDaysAgo(0),
        status: 'Present',
        check_in: isoDaysAgo(0, 9, 12),
        check_out: null,
        location: 'Bengaluru Branch (Demo)',
        created_at: isoDaysAgo(0, 9, 12),
      },
      {
        id: 'att-3',
        user_id: 'u-demo-user',
        user_email: DEMO_USER_EMAIL,
        employee_name: 'Demo User',
        date: dateStrDaysAgo(1),
        status: 'Present',
        check_in: isoDaysAgo(1, 9, 2),
        check_out: isoDaysAgo(1, 18, 10),
        location: 'HQ Campus (Demo)',
        created_at: isoDaysAgo(1, 9, 2),
      },
    ],
    tasks: [
      {
        id: 'T1',
        title: 'Finalize Q1 Attendance Audit',
        description: 'Review shift logs and approve pending corrections.',
        assigned_to: 'Demo User',
        assigned_to_email: DEMO_USER_EMAIL,
        status: 'In Progress',
        priority: 'High',
        due_date: dateStrDaysAgo(-2),
        created_at: isoDaysAgo(2),
      },
      {
        id: 'T2',
        title: 'Prepare Monthly Payroll Export',
        description: 'Verify approved travel claims before payroll run.',
        assigned_to: 'Diya Sharma',
        assigned_to_email: 'diya.sharma@example.com',
        status: 'Pending',
        priority: 'Medium',
        due_date: dateStrDaysAgo(-4),
        created_at: isoDaysAgo(1),
      },
      {
        id: 'T3',
        title: 'Update Onboarding Checklist',
        description: 'Add remote work policy PDF for new hires.',
        assigned_to: 'Aarav Patel',
        assigned_to_email: 'aarav.patel@example.com',
        status: 'Completed',
        priority: 'Low',
        due_date: dateStrDaysAgo(1),
        created_at: isoDaysAgo(5),
      },
    ],
    leaves: [
      {
        id: 'L1',
        employee_name: 'Ananya Gupta',
        user_email: 'ananya.gupta@example.com',
        type: 'Casual',
        start_date: dateStrDaysAgo(-1),
        end_date: dateStrDaysAgo(-2),
        reason: 'Family event',
        status: 'Pending',
        created_at: isoDaysAgo(1),
      },
      {
        id: 'L2',
        employee_name: 'Ishaan Reddy',
        user_email: 'ishaan.reddy@example.com',
        type: 'Sick',
        start_date: dateStrDaysAgo(2),
        end_date: dateStrDaysAgo(1),
        reason: 'Medical rest',
        status: 'Approved',
        created_at: isoDaysAgo(3),
      },
    ],
    leave_requests: [
      {
        id: 'LR1',
        employee_name: 'Ananya Gupta',
        user_email: 'ananya.gupta@example.com',
        type: 'Casual',
        start_date: dateStrDaysAgo(-1),
        end_date: dateStrDaysAgo(-2),
        reason: 'Family event',
        status: 'Pending',
        created_at: isoDaysAgo(1),
      },
    ],
    travel_claims: [
      {
        id: 'C1',
        employee_name: 'Rohan Mehta',
        user_email: 'rohan.mehta@example.com',
        title: 'Client Visit — Bengaluru Hub',
        amount: 2450,
        date: dateStrDaysAgo(2),
        status: 'Pending',
        description: 'Cab & lunch receipts during client onboarding.',
        created_at: isoDaysAgo(2),
      },
    ],
    announcements: [
      {
        id: 'ann-1',
        title: 'Welcome to the Live Demo Sandbox',
        content: 'Feel free to create, edit, or delete records. Everything resets automatically on logout or after 10 minutes.',
        author: 'Demo Admin',
        priority: 'high',
        created_at: isoDaysAgo(0, 8, 30),
      },
      {
        id: 'ann-2',
        title: 'Town Hall Friday at 4:00 PM',
        content: 'Quarterly roadmap updates and team pulse highlights.',
        author: 'Diya Sharma',
        priority: 'normal',
        created_at: isoDaysAgo(1, 14, 0),
      },
    ],
    polls: [
      {
        id: 'poll-1',
        question: 'Preferred day for team lunch?',
        options: ['Wednesday', 'Thursday', 'Friday'],
        votes: { Wednesday: 2, Thursday: 3, Friday: 5 },
        created_by: 'Demo Admin',
        created_at: isoDaysAgo(1),
      },
    ],
    documents: [
      {
        id: 'doc-1',
        title: 'Employee Handbook (Demo).pdf',
        category: 'Policy',
        url: '#',
        uploaded_by: 'Diya Sharma',
        created_at: isoDaysAgo(10),
      },
    ],
    timesheets: [
      {
        id: 'ts-1',
        employee_name: 'Demo User',
        user_email: DEMO_USER_EMAIL,
        project: 'Attendance Sandbox',
        hours: 8,
        date: dateStrDaysAgo(1),
        notes: 'Reviewed demo dashboards and reports.',
        status: 'Approved',
        created_at: isoDaysAgo(1),
      },
    ],
    calendar_events: [
      {
        id: 'evt-1',
        title: 'Weekly Standup',
        date: dateStrDaysAgo(-1),
        time: '10:00 AM',
        created_at: isoDaysAgo(2),
      },
    ],
    audit_logs: [
      {
        id: 'log-1',
        actor: DEMO_ADMIN_EMAIL,
        action: 'Demo database initialized',
        details: 'Auto-reset active (logout or 10 minutes)',
        created_at: isoDaysAgo(0, 8, 0),
      },
    ],
    attendance_corrections: [],
    onboarding_tasks: [],
    job_postings: [],
    applicants: [],
    visitors: [],
    workflows: [],
    messages: [],
    tickets: [],
    helpdesk_tickets: [],
    violations: [],
    assets: [],
    assets_inventory: [],
    user_courses: [],
    moods: [],
    notifications: [],
    payroll_adjustments: [],
    holidays: [],
    integrations: [],
  };
}

function loadDb(): Record<string, any[]> {
  enforceExpiry();
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (!raw) {
      const seed = createSeedDb();
      localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    const seed = createSeedDb();
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(seed));
    return seed;
  }
}

function saveDb(db: Record<string, any[]>): void {
  try {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
  } catch (err) {
    console.warn('Demo DB save failed:', err);
  }
}

export function getDemoRemainingMs(): number | null {
  const startedStr = localStorage.getItem(DEMO_SESSION_START_KEY);
  if (!startedStr) return null;
  const started = parseInt(startedStr, 10);
  if (Number.isNaN(started)) return null;
  return Math.max(0, DEMO_RESET_MS - (Date.now() - started));
}

export function startDemoTimer(): void {
  localStorage.setItem(DEMO_SESSION_START_KEY, String(Date.now()));
}

export function resetDemoData(options: { reload?: boolean } = {}): void {
  localStorage.removeItem(DEMO_DB_KEY);
  localStorage.removeItem(DEMO_SESSION_START_KEY);
  APP_USER_KEYS.forEach((k) => localStorage.removeItem(k));
  try {
    sessionStorage.clear();
  } catch {
    // ignore storage restrictions
  }
  const fresh = createSeedDb();
  try {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(fresh));
  } catch {
    // ignore storage restrictions
  }
  if (options.reload) {
    window.location.reload();
  }
}

function enforceExpiry(): boolean {
  const remaining = getDemoRemainingMs();
  if (remaining !== null && remaining <= 0) {
    resetDemoData({ reload: true });
    return true;
  }
  return false;
}

function applyFilters(rows: any[], filters: any[] = []): any[] {
  let out = [...rows];
  for (const f of filters) {
    const col = f.column;
    const val = f.value;
    switch (f.operator) {
      case 'eq':
        out = out.filter((item) => item[col] === val);
        break;
      case 'neq':
        out = out.filter((item) => item[col] !== val);
        break;
      case 'is':
        out = out.filter((item) => (val === null ? item[col] == null : item[col] === val));
        break;
      case 'in':
        out = out.filter((item) => Array.isArray(val) && val.includes(item[col]));
        break;
      case 'ilike': {
        const pattern = String(val ?? '').split('%').map(escapeRegex).join('.*');
        const re = new RegExp(`^${pattern}$`, 'i');
        out = out.filter((item) => re.test(String(item[col] ?? '')));
        break;
      }
      case 'contains':
        out = out.filter(
          (item) => Array.isArray(item[col]) && Array.isArray(val) && val.every((v) => item[col].includes(v)),
        );
        break;
      case 'gte':
        out = out.filter((item) => item[col] >= val);
        break;
      case 'lte':
        out = out.filter((item) => item[col] <= val);
        break;
      case 'gt':
        out = out.filter((item) => item[col] > val);
        break;
      case 'lt':
        out = out.filter((item) => item[col] < val);
        break;
      case 'or': {
        const conditions = String(val || '').split(',');
        out = out.filter((item) =>
          conditions.some((cond) => {
            const [c, op, expected] = cond.split('.');
            if (op === 'eq') return String(item[c]) === expected;
            if (op === 'neq') return String(item[c]) !== expected;
            return false;
          }),
        );
        break;
      }
      default:
        break;
    }
  }
  return out;
}

function jsonRes(payload: any, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function parseBody(init?: RequestInit): Promise<any> {
  if (!init?.body) return {};
  if (typeof init.body === 'string') {
    try {
      return JSON.parse(init.body);
    } catch {
      return {};
    }
  }
  return {};
}

async function handleDemoApi(url: string, init?: RequestInit): Promise<Response> {
  if (enforceExpiry()) {
    return jsonRes({ data: null, error: { message: 'Demo session expired and reset.' } }, 401);
  }

  const parsed = new URL(url, window.location.origin);
  const path = parsed.pathname.replace(/^\/api/, '');
  const method = (init?.method || 'GET').toUpperCase();
  const body = await parseBody(init);
  const db = loadDb();

  // --- Auth ---
  if (path === '/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const user = (db.profiles || []).find(
      (p) => String(p.email || '').toLowerCase() === email,
    );
    if (!user || user.password !== password) {
      return jsonRes({ error: { message: 'Invalid login credentials' } }, 401);
    }
    startDemoTimer();
    const userPayload = {
      id: user.id,
      email: user.email,
      user_metadata: { role: user.role },
    };
    return jsonRes({
      data: {
        user: userPayload,
        session: {
          access_token: `demo-token-${user.id}`,
          user: userPayload,
        },
      },
      error: null,
    });
  }

  if (path === '/auth/signup' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if ((db.profiles || []).some((p) => String(p.email || '').toLowerCase() === email)) {
      return jsonRes({ error: { message: 'User already exists' } }, 400);
    }
    return jsonRes({ data: { user: { id: `demo-${Date.now()}`, email } }, error: null });
  }

  // --- Generic Query Engine ---
  if (path === '/query' && method === 'POST') {
    const { table, action = 'select', filters = [], order, single, insertData, updateData } = body;
    const rows = Array.isArray(db[table]) ? db[table] : [];

    if (action === 'insert') {
      const incoming = Array.isArray(insertData) ? insertData : [insertData];
      const created = incoming.map((rec: any) => ({
        id: rec.id || `${table}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        created_at: rec.created_at || new Date().toISOString(),
        ...rec,
      }));
      db[table] = [...rows, ...created];
      saveDb(db);
      return jsonRes({ data: Array.isArray(insertData) ? created : created[0], error: null });
    }

    let filtered = applyFilters(rows, filters);

    if (action === 'update') {
      const ids = new Set(filtered.map((item) => item.id));
      const updatedRows = rows.map((item) =>
        ids.has(item.id) ? { ...item, ...updateData, updated_at: new Date().toISOString() } : item,
      );
      db[table] = updatedRows;
      saveDb(db);
      const updated = updatedRows.filter((item) => ids.has(item.id));
      return jsonRes({ data: single ? updated[0] || null : updated, error: null });
    }

    if (action === 'delete') {
      const ids = new Set(filtered.map((item) => item.id));
      db[table] = rows.filter((item) => !ids.has(item.id));
      saveDb(db);
      return jsonRes({ data: filtered, error: null });
    }

    if (order?.column) {
      filtered.sort((a, b) => {
        if (a[order.column] < b[order.column]) return order.ascending ? -1 : 1;
        if (a[order.column] > b[order.column]) return order.ascending ? 1 : -1;
        return 0;
      });
    }

    return jsonRes({ data: single ? filtered[0] ?? null : filtered, error: null });
  }

  // --- SaaS / Branding Settings ---
  if (path === '/settings/saas' || path === '/settings/saas_full') {
    const current = (db.system_settings && db.system_settings[0]) || {};
    const defaults = {
      company_name: 'Acme Demo Corp',
      company_logo: '',
      saas_gateway_url: 'https://demo.example.com',
      smtp_provider: 'local',
      smtp_host: '',
      smtp_port: '',
      smtp_user: '',
      smtp_pass: '',
      report_frequency: 'Monthly',
      company_holidays: '[]',
      maintenance_mode: false,
    };
    if (method === 'POST' || method === 'PUT') {
      const merged = { ...defaults, ...current, ...body, updated_at: new Date().toISOString() };
      db.system_settings = [merged];
      saveDb(db);
      return jsonRes({ success: true, ...merged, settings: merged });
    }
    const merged = { ...defaults, ...current, maintenance_mode: Boolean(current.maintenance_mode) };
    return jsonRes({
      success: true,
      ...merged,
      settings: merged,
    });
  }

  if (path === '/settings/payslip') {
    return jsonRes({ success: true, companyName: 'Acme Demo Corp', address: 'Demo Tech Park, Hyderabad', currency: 'INR' });
  }

  // --- Notifications ---
  if (path.startsWith('/notifications/pending/')) {
    return jsonRes({ notifications: [] });
  }
  if (path === '/notifications/vapidPublicKey') {
    return jsonRes({ publicKey: '' });
  }
  if (path.startsWith('/notifications/')) {
    return jsonRes({ success: true, message: 'Simulated in demo mode.' });
  }

  // --- Location ---
  if (path === '/location/fleet') {
    return jsonRes({
      locations: [
        { user_id: 'u-e001', name: 'Aarav Patel', email: 'aarav.patel@example.com', latitude: 17.4835, longitude: 78.3708, accuracy: 20, updated_at: isoDaysAgo(0, 9, 5) },
        { user_id: 'u-e003', name: 'Rohan Mehta', email: 'rohan.mehta@example.com', latitude: 12.9716, longitude: 77.5946, accuracy: 25, updated_at: isoDaysAgo(0, 9, 12) },
      ],
    });
  }
  if (path === '/location/timeline') {
    return jsonRes({ timeline: [] });
  }
  if (path === '/location/update' || path === '/kiosk-verify-location') {
    return jsonRes({ success: true, verified: true });
  }

  // --- HRMS / Bulk / Payroll / Uploads ---
  if (path === '/hrms/employees') {
    return jsonRes(db.profiles || []);
  }
  if (path === '/profiles/bulk' && method === 'POST') {
    const incoming = Array.isArray(body.profiles) ? body.profiles : [];
    const added = incoming.map((p: any, i: number) => ({
      id: `bulk-${Date.now()}-${i}`,
      created_at: new Date().toISOString(),
      approval_status: 'Approved',
      ...p,
    }));
    db.profiles = [...(db.profiles || []), ...added];
    saveDb(db);
    return jsonRes({ success: true, count: added.length, data: added });
  }
  if (path === '/upload') {
    return jsonRes({ success: true, url: 'https://ui-avatars.com/api/?name=Uploaded&background=6366f1&color=fff' });
  }
  if (path === '/payroll/submit' || path === '/reports/send-now') {
    return jsonRes({ success: true, message: 'Simulated in Demo Mode — resets on logout or after 10 min.' });
  }

  // --- Digital Twin / AI Mocks (zero external AI calls) ---
  if (path === '/ollama/tags') {
    return jsonRes({ models: [{ name: 'demo-twin (local mock)' }] });
  }
  if (path === '/ceo-twin/flagged') {
    return jsonRes([]);
  }
  if (path === '/ceo-twin/finance') {
    return jsonRes([]);
  }
  if (path === '/ceo-twin/schedule') {
    return jsonRes([]);
  }
  if (path === '/ceo-twin/chats') {
    return jsonRes(method === 'GET' ? [] : { success: true });
  }
  if (path === '/ceo-twin/query') {
    return jsonRes({
      response: `[Demo Mode AI] Received: "${body.prompt || ''}". You currently have ${(db.profiles || []).length} users and ${(db.tasks || []).length} tasks in your sandbox. All edits reset on logout or after 10 minutes.`,
    });
  }

  return jsonRes({ success: true, data: null });
}

function formatCountdown(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function mountDemoBanner(): void {
  const BANNER_ID = 'aetheria-demo-timer-pill';
  if (document.getElementById(BANNER_ID)) return;

  const pill = document.createElement('div');
  pill.id = BANNER_ID;
  pill.style.cssText =
    'position:fixed;bottom:14px;right:14px;z-index:99999;display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:999px;background:rgba(15,23,42,0.92);color:#e2e8f0;border:1px solid rgba(99,102,241,0.45);box-shadow:0 8px 24px rgba(0,0,0,0.35);font-family:system-ui,-apple-system,sans-serif;font-size:12px;backdrop-filter:blur(8px);';

  const dot = document.createElement('span');
  dot.style.cssText = 'width:8px;height:8px;border-radius:50%;background:#10b981;flex-shrink:0;';

  const label = document.createElement('span');
  label.textContent = 'DEMO';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Reset';
  btn.style.cssText =
    'margin-left:2px;padding:2px 8px;border-radius:999px;border:1px solid rgba(255,255,255,0.2);background:rgba(99,102,241,0.28);color:#fff;font-size:11px;font-weight:600;cursor:pointer;';
  btn.addEventListener('click', () => {
    resetDemoData({ reload: true });
  });

  pill.appendChild(dot);
  pill.appendChild(label);
  pill.appendChild(btn);
  document.body.appendChild(pill);

  const update = () => {
    const remaining = getDemoRemainingMs();
    if (remaining === null) {
      label.textContent = 'DEMO · Auto-resets on logout or 10m';
      dot.style.background = '#10b981';
    } else if (remaining <= 0) {
      resetDemoData({ reload: true });
    } else {
      label.textContent = `DEMO · Resets in ${formatCountdown(remaining)}`;
      dot.style.background = remaining < 60_000 ? '#f59e0b' : '#10b981';
    }
  };
  update();
  window.setInterval(update, 1000);
}

// Install fetch interceptor immediately before React mounts
export function installDemoMock(): void {
  if ((window as any).__aetheriaDemoMockInstalled) return;
  (window as any).__aetheriaDemoMockInstalled = true;

  // Check expiry on boot before anything reads stale data
  enforceExpiry();
  loadDb();

  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    if (url.startsWith('/api/') || url === '/api') {
      return handleDemoApi(url, init);
    }
    if (url.startsWith('https://localhost:3000/api/') || url.includes('api.aetheriatechnologies.com/v1/bugs')) {
      return jsonRes({ success: true, submitted: false });
    }
    return nativeFetch(input, init);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountDemoBanner);
  } else {
    mountDemoBanner();
  }
}

installDemoMock();
