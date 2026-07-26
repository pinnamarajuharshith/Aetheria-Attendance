const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');
db.all("SELECT id, email, role FROM profiles", (err, rows) => {
    console.log(err || rows);
});
