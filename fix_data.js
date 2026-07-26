import sqlite3 from 'sqlite3';
import path from 'path';

const appDataPath = process.env.APPDATA || process.env.HOME + '/.local/share';
const dbPath = path.join(appDataPath, 'Aetheria', 'aetheria.db');
const db = new sqlite3.Database(dbPath);

const now = new Date().toISOString();

db.serialize(() => {
  db.run('INSERT OR IGNORE INTO roles (id, name, created_at) VALUES (?,?,?)', [Date.now().toString(), 'Admin', now]);
  db.run('INSERT OR IGNORE INTO roles (id, name, created_at) VALUES (?,?,?)', [(Date.now()+1).toString(), 'Employee', now]);
  db.run('INSERT OR IGNORE INTO roles (id, name, created_at) VALUES (?,?,?)', [(Date.now()+2).toString(), 'Manager', now]);
  db.run('INSERT OR IGNORE INTO roles (id, name, created_at) VALUES (?,?,?)', [(Date.now()+3).toString(), 'Company Admin', now]);
  db.run('INSERT OR IGNORE INTO roles (id, name, created_at) VALUES (?,?,?)', [(Date.now()+4).toString(), 'HR', now]);
  
  // also let's rename posted_date to created_at in job_postings if needed, but it's easier to alter the table
  db.run('ALTER TABLE job_postings ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP', (err) => {
     if (err) console.log(err.message);
  });
  
  console.log("Roles inserted and job_postings patched");
});
