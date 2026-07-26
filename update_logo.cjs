const sqlite = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'template.db');
const db = new sqlite.Database(dbPath);

const imagePath = 'C:\\Users\\DELL\\Downloads\\aetheria website\\favicon.png';
const imageBuf = fs.readFileSync(imagePath);
const base64Image = 'data:image/png;base64,' + imageBuf.toString('base64');

db.serialize(() => {
  db.run(`DELETE FROM system_settings WHERE key = ?`, ['company_logo']);
  db.run(`INSERT INTO system_settings (key, value) VALUES (?, ?)`, ['company_logo', base64Image]);
  
  db.run(`DELETE FROM system_settings WHERE key = ?`, ['company_name']);
  db.run(`INSERT INTO system_settings (key, value) VALUES (?, ?)`, ['company_name', 'Aetheria']);
});

setTimeout(() => {
  db.close();
  console.log('Done!');
}, 2000);
