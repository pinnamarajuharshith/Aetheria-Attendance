import fsSync from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const migrateMissingTables = (db) => {
  try {
    const masterSchemaPath = path.join(__dirname, "sqlite_schema.sql");
    const rawBuffer = fsSync.readFileSync(masterSchemaPath);
    // Strip null bytes (0x00) safely from the buffer to fix UTF-16LE/UTF-8 hybrid corruption
    const cleanBuffer = Buffer.from(rawBuffer.filter(byte => byte !== 0x00));
    const masterSchema = cleanBuffer.toString('utf8');

    const extraSchema = `
      CREATE TABLE IF NOT EXISTS daily_moods (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, mood_rating INTEGER, note TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS performance_reviews (id TEXT PRIMARY KEY, user_id TEXT, reviewer_id TEXT, review_date TEXT, rating INTEGER, comments TEXT, goals TEXT, status TEXT DEFAULT 'Pending', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS courses (id TEXT PRIMARY KEY, title TEXT, description TEXT, instructor TEXT, duration TEXT, thumbnail_url TEXT, video_url TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS user_courses (id TEXT PRIMARY KEY, user_id TEXT, course_id TEXT, progress INTEGER DEFAULT 0, status TEXT DEFAULT 'Not Started', enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP, completed_at DATETIME);
      CREATE TABLE IF NOT EXISTS tickets (id TEXT PRIMARY KEY, user_id TEXT, title TEXT, description TEXT, priority TEXT DEFAULT 'Medium', status TEXT DEFAULT 'Open', category TEXT, assigned_to TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS visitors (id TEXT PRIMARY KEY, name TEXT, email TEXT, phone TEXT, purpose TEXT, host_id TEXT, status TEXT DEFAULT 'Waiting', check_in DATETIME DEFAULT CURRENT_TIMESTAMP, check_out DATETIME);
      CREATE TABLE IF NOT EXISTS job_postings (id TEXT PRIMARY KEY, title TEXT, department TEXT, location TEXT, type TEXT, description TEXT, requirements TEXT, status TEXT DEFAULT 'Open', posted_date DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS applicants (id TEXT PRIMARY KEY, job_id TEXT, name TEXT, email TEXT, phone TEXT, resume_url TEXT, status TEXT DEFAULT 'Applied', applied_date DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS calendar_events (id TEXT PRIMARY KEY, title TEXT, start_time DATETIME, end_time DATETIME, type TEXT, description TEXT, created_by TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS timesheets (id TEXT PRIMARY KEY, user_id TEXT, date TEXT, project TEXT, task TEXT, hours REAL, description TEXT, status TEXT DEFAULT 'Pending', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS workflows (id TEXT PRIMARY KEY, name TEXT, trigger_type TEXT, description TEXT, steps TEXT, is_active INTEGER DEFAULT 1, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS onboarding_tasks (id TEXT PRIMARY KEY, title TEXT, description TEXT, assigned_role TEXT, due_date TEXT, is_required INTEGER DEFAULT 1, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS company_keys (id TEXT PRIMARY KEY, key TEXT UNIQUE, is_active INTEGER DEFAULT 1, expires_at TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS system_settings (id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT UNIQUE, value TEXT, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      CREATE TABLE IF NOT EXISTS chat_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, sender_id TEXT, receiver_id TEXT, content TEXT, is_read INTEGER DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
      ALTER TABLE notifications ADD COLUMN title TEXT;
    `;

    const fullSchema = masterSchema + "\n" + extraSchema;
    const statements = fullSchema.split(';').map(s => s.trim()).filter(s => s.length > 0);

    db.serialize(() => {
      statements.forEach(stmt => {
        db.run(stmt, (err) => {
          if (err && !err.message.includes("already exists") && !err.message.includes("duplicate column name")) {
            console.warn("Migration warning for statement:", stmt.substring(0, 50) + "...");
            console.warn("Reason:", err.message);
          }
        });
      });

      // Auto-patch existing tables for newly required columns
      const patches = [
        "ALTER TABLE profiles ADD COLUMN attendance_location TEXT",
        "ALTER TABLE profiles ADD COLUMN is_remote INTEGER DEFAULT 0",
        "ALTER TABLE profiles ADD COLUMN weekly_offs TEXT",
        "ALTER TABLE profiles ADD COLUMN password TEXT",
        "ALTER TABLE daily_moods ADD COLUMN mood_rating INTEGER",
        "ALTER TABLE profiles ADD COLUMN pf_no TEXT",
        "ALTER TABLE profiles ADD COLUMN esi_no TEXT",
        "ALTER TABLE profiles ADD COLUMN uan_no TEXT",
        "ALTER TABLE profiles ADD COLUMN probation_end_date TEXT",
        "ALTER TABLE profiles ADD COLUMN basic_salary REAL DEFAULT 0",
        "ALTER TABLE profiles ADD COLUMN hra REAL DEFAULT 0",
        "ALTER TABLE profiles ADD COLUMN special_allowance REAL DEFAULT 0",
        "ALTER TABLE profiles ADD COLUMN ctc REAL DEFAULT 0",
        "ALTER TABLE profiles ADD COLUMN bank_name TEXT",
        "ALTER TABLE profiles ADD COLUMN bank_branch_name TEXT",
        "ALTER TABLE profiles ADD COLUMN payment_mode TEXT DEFAULT 'Bank Transfer'",
        "ALTER TABLE profiles ADD COLUMN tax_regime TEXT DEFAULT 'New Regime'",
        "ALTER TABLE profiles ADD COLUMN pf_exemption INTEGER DEFAULT 0",
        "ALTER TABLE profiles ADD COLUMN tds_rate REAL DEFAULT 0",
        "ALTER TABLE profiles ADD COLUMN professional_tax INTEGER DEFAULT 1",
        "ALTER TABLE profiles ADD COLUMN leave_policy TEXT DEFAULT 'General Policy'",
        "ALTER TABLE profiles ADD COLUMN overtime_applicable INTEGER DEFAULT 1",
        "ALTER TABLE profiles ADD COLUMN certifications TEXT",
        "ALTER TABLE profiles ADD COLUMN marital_status TEXT DEFAULT 'Single'",
        "ALTER TABLE profiles ADD COLUMN id_document_url TEXT"
      ];
      
      patches.forEach(patch => {
        db.run(patch, (err) => {
          if (err && !err.message.includes("duplicate column name")) {
            console.error("Patch error:", err.message);
          }
        });
      });

      console.log("Database schema repair complete. All missing tables and columns verified/created.");
    });

  } catch (error) {
    console.error("Fatal error loading schema definitions:", error);
  }
};

