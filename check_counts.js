import sqlite3 from 'sqlite3';
import path from 'path';

const appDataPath = process.env.APPDATA || process.env.HOME + '/.local/share';
const dbPath = path.join(appDataPath, 'Aetheria', 'aetheria.db');
const db = new sqlite3.Database(dbPath);

db.all("SELECT name FROM sqlite_master WHERE type='table'", [], (err, tables) => {
  if (err) throw err;
  tables.forEach(t => {
    db.get('SELECT COUNT(*) as count FROM ' + t.name, [], (err, row) => {
      if (!err && row.count > 0) {
        console.log(t.name + ': ' + row.count);
      }
    });
  });
});
