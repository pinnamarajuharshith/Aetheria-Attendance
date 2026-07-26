const Database = require('better-sqlite3'); 
const db = new Database('template.db'); 
try {
  console.log(db.prepare('SELECT * FROM leaves').all());
} catch (e) {
  console.error(e.message);
}
