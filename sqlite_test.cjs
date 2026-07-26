const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
  db.run("CREATE TABLE users (id TEXT, name TEXT)");
  
  db.all("INSERT INTO users (id, name) VALUES ('2', 'Bob') RETURNING *", [], (err, rows) => {
    console.log("RETURNING * result:", err || rows);
  });
});
