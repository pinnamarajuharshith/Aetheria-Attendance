const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

let sql = fs.readFileSync('supabase_tables_recreate.sql', 'utf8');

// Clean PostgreSQL specific syntax for SQLite
sql = sql.replace(/public\./g, '');
sql = sql.replace(/uuid DEFAULT uuid_generate_v4\(\)/gi, 'TEXT');
sql = sql.replace(/uuid DEFAULT extensions\.uuid_generate_v4\(\)/gi, 'TEXT');
sql = sql.replace(/\buuid\b/gi, 'TEXT');
sql = sql.replace(/timestamp with time zone/gi, 'TEXT');
sql = sql.replace(/timestamp without time zone/gi, 'TEXT');
sql = sql.replace(/JSONB/gi, 'TEXT');
sql = sql.replace(/TEXT\[\]/gi, 'TEXT');
sql = sql.replace(/\bboolean\b/gi, 'INTEGER');
sql = sql.replace(/\bSERIAL\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT');
sql = sql.replace(/\bauth\./g, '');
sql = sql.replace(/\brealtime\./g, '');
sql = sql.replace(/\bstorage\./g, '');
sql = sql.replace(/\bvault\./g, '');

// Remove RLS and Policies
sql = sql.replace(/ALTER TABLE .* ENABLE ROW LEVEL SECURITY;/g, '');
sql = sql.replace(/CREATE POLICY .*;/g, '');
sql = sql.replace(/GRANT .*;/g, '');

// Clean up function and trigger creations (SQLite doesn't support PL/pgSQL)
sql = sql.replace(/CREATE OR REPLACE FUNCTION[\s\S]*?LANGUAGE plpgsql;/g, '');
sql = sql.replace(/CREATE TRIGGER[\s\S]*?EXECUTE FUNCTION.*?;/g, '');

// Save cleaned schema
fs.writeFileSync('sqlite_schema.sql', sql);

const db = new sqlite3.Database('template.db');
db.serialize(() => {
  const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
  for (const stmt of statements) {
    if (!stmt.startsWith('CREATE TABLE') && !stmt.startsWith('ALTER TABLE')) continue;
    db.run(stmt, err => {
      if (err) console.log("Skipping/Error:", err.message);
    });
  }
  
  db.run("ALTER TABLE profiles ADD COLUMN password TEXT", () => {
    // Insert default admin
    db.run(`INSERT INTO profiles (id, email, password, role, name) VALUES ('12345', 'admin@aetheriatechnologies.com', 'admin', 'admin', 'Administrator')`, err => {
      if(err) console.log("Admin insert error:", err.message);
      else console.log("Admin inserted successfully!");
    });
  });
});
