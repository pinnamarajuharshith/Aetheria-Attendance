const fs = require('fs');
const sqlite3 = require('sqlite3');
const files = ['database.sqlite', 'local_proxy.db', 'template.db', 'db/aetheria.db'];
files.forEach(f => {
  if (fs.existsSync(f)) {
    const db = new sqlite3.Database(f);
    db.all("SELECT name FROM sqlite_master WHERE type='table' AND name='admin_notifications'", (err, rows) => {
      if (rows && rows.length > 0) console.log(f + ' has admin_notifications table');
    });
    db.all("SELECT name FROM sqlite_master WHERE type='table' AND name='notifications'", (err, rows) => {
      if (rows && rows.length > 0) {
        console.log(f + ' has notifications table');
        db.run('ALTER TABLE notifications ADD COLUMN title TEXT;', (err) => {
          if (err) console.error(err.message);
          else console.log('Successfully added title to ' + f);
        });
      }
    });
  }
});
