const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to DB:', err.message);
    process.exit(1);
  }
});

db.serialize(() => {
  // Ensure table exists
  db.run(`CREATE TABLE IF NOT EXISTS integrations (
    id TEXT PRIMARY KEY,
    name TEXT,
    status TEXT,
    last_sync TEXT
  )`);

  const stmt = db.prepare("INSERT OR REPLACE INTO integrations (id, name, status, last_sync) VALUES (?, ?, ?, ?)");
  
  const initialIntegrations = [
    { id: 'I1', name: 'Slack', status: 'Connected', last_sync: '5 mins ago' },
    { id: 'I2', name: 'Google Workspace', status: 'Connected', last_sync: '1 hour ago' },
    { id: 'I3', name: 'Jira', status: 'Disconnected', last_sync: 'Never' },
    { id: 'I4', name: 'Aetheria SaaS', status: 'Active', last_sync: 'Just now' }
  ];

  initialIntegrations.forEach(i => {
    stmt.run(i.id, i.name, i.status, i.last_sync);
  });
  
  stmt.finalize();
  
  console.log("Successfully seeded integrations table.");
});

db.close();
