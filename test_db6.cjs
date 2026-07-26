const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');
db.all("SELECT email FROM profiles", (err, rows) => {
    if (err) console.error(err);
    else console.log(rows);
});
