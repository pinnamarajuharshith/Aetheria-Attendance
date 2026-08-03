const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('local_database.sqlite');
db.all("SELECT email, role FROM profiles", (err, rows) => {
  console.log(rows);
});
