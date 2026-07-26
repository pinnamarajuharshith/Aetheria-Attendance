const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');
db.run("DELETE FROM locations WHERE user_id = 'admin@aetheriatechnologies.com'", (err) => {
    console.log(err || 'Cleaned up dummy location');
});
