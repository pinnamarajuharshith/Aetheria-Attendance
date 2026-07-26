const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');
db.all("SELECT id, email, approval_status, is_2fa_verified FROM profiles WHERE email = 'alice@aetheriatechnologies.com'", (err, rows) => {
    console.log(rows);
});
