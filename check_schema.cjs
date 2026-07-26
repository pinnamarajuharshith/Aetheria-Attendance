const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('template.db');

db.all("SELECT sql FROM sqlite_master WHERE type='table' AND name='audit_logs';", (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log(JSON.stringify(rows, null, 2));
    }
});
db.close();
