import sqlite3 from 'sqlite3';
import path from 'path';
const dbPath = path.join(process.env.APPDATA, 'Aetheria', 'aetheria.db');
const sqlite = sqlite3.verbose();
const db = new sqlite.Database(dbPath);
db.run("CREATE TABLE IF NOT EXISTS audit_logs (id TEXT PRIMARY KEY, action TEXT, user_id TEXT, details TEXT, timestamp TEXT DEFAULT CURRENT_TIMESTAMP)", (err) => {
    if (err) console.error(err);
    else console.log('audit_logs table created');
    db.close();
});
