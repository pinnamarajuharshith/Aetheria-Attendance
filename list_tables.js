import sqlite3 from 'sqlite3';
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');
db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
    console.log(JSON.stringify(rows, null, 2));
});
