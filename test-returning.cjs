const sqlite = require('sqlite3'); 
const path = require('path'); 
const dbPath = path.join(process.env.APPDATA, 'Aetheria', 'aetheria.db'); 
const db = new sqlite.Database(dbPath); 
db.all('INSERT INTO messages (id, sender_id, receiver_id, content) VALUES ($1, $2, $3, $4) RETURNING *', {$1: 'test', $2: 'a', $3: 'b', $4: 'c'}, (err, rows) => { 
  console.log(err || rows); 
});
