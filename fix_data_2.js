import sqlite3 from 'sqlite3';
import path from 'path';

const appDataPath = process.env.APPDATA || process.env.HOME + '/.local/share';
const dbPath = path.join(appDataPath, 'Aetheria', 'aetheria.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run('INSERT OR IGNORE INTO roles (id, name) VALUES (?,?)', [Date.now().toString(), 'Admin']);
  db.run('INSERT OR IGNORE INTO roles (id, name) VALUES (?,?)', [(Date.now()+1).toString(), 'Employee']);
  db.run('INSERT OR IGNORE INTO roles (id, name) VALUES (?,?)', [(Date.now()+2).toString(), 'Manager']);
  db.run('INSERT OR IGNORE INTO roles (id, name) VALUES (?,?)', [(Date.now()+3).toString(), 'Company Admin']);
  db.run('INSERT OR IGNORE INTO roles (id, name) VALUES (?,?)', [(Date.now()+4).toString(), 'HR']);
  
  // also let's rename posted_date to created_at in job_postings if needed, but it's easier to alter the table
  db.run('ALTER TABLE job_postings ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP', (err) => {
     if (err) console.log('job_postings patch error:', err.message);
  });
  
  // check messages, leave_requests, audit_logs
  db.all('SELECT * FROM messages LIMIT 1', (err, rows) => console.log('messages:', err ? err.message : rows));
  db.all('SELECT * FROM audit_logs LIMIT 1', (err, rows) => console.log('audit_logs:', err ? err.message : rows));
  db.all('SELECT * FROM leaves LIMIT 1', (err, rows) => console.log('leaves:', err ? err.message : rows));
  
  console.log("Roles inserted and job_postings patched");
});
