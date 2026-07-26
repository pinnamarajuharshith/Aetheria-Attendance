const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');
db.all("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('payroll_adjustments', 'claims')", (err, rows) => {
    console.log(err || rows);
});
