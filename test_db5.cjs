const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');
db.run("UPDATE profiles SET approval_status = 'Approved' WHERE email LIKE '%@aetheriatechnologies.com'", (err) => {
    if (err) console.error(err);
    else console.log('Approved all dummy users');
});
