import sqlite3 from 'sqlite3';
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');
db.all("SELECT id, email, name, role, company FROM profiles", (err, rows) => {
    console.log(JSON.stringify(rows, null, 2));
});
