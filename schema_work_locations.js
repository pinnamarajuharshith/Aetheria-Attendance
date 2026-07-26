import sqlite3 from 'sqlite3';
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');
db.all("PRAGMA table_info(work_locations);", (err, rows) => {
    console.log(JSON.stringify(rows, null, 2));
});
