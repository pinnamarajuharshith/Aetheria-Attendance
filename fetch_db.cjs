const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(process.env.APPDATA, 'Aetheria', 'aetheria.db');
const db = new sqlite3.Database(dbPath);
db.all("SELECT sql FROM sqlite_master WHERE type='table' AND name='messages'", (err, rows) => {
  console.log(err || rows);
});
