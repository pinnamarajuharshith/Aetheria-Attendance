const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(process.env.APPDATA + '/Aetheria/aetheria.db');
db.run("INSERT INTO locations (user_id, latitude, longitude, accuracy) VALUES ('admin@aetheriatechnologies.com', 28.7041, 77.1025, 10)", (err) => {
    console.log(err || 'Inserted dummy location');
});
