const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(process.env.APPDATA, 'Aetheria', 'aetheria.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.all("SELECT sql FROM sqlite_master WHERE name='claims' OR name='tasks' OR name='payroll_adjustments'", (err, rows) => {
        if (err) console.error(err);
        else console.log(JSON.stringify(rows, null, 2));
    });
});
