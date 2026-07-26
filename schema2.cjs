const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const db = new sqlite3.Database(path.join(process.env.APPDATA, 'Aetheria', 'aetheria.db'));
db.all("SELECT name, sql FROM sqlite_master WHERE type='table' AND name IN ('leaves', 'leave_requests', 'leave_applications', 'profiles')", (err, rows) => {
    console.log(rows);
    db.close();
});
