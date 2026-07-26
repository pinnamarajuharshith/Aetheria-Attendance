const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(process.env.APPDATA, 'Aetheria', 'aetheria.db');

const db = new sqlite3.Database(dbPath);

const dummyUsers = [
  { id: 'user_101', name: 'Alice Smith', email: 'alice@aetheriatechnologies.com', role: 'Employee', phone: '1234567890' },
  { id: 'user_102', name: 'Bob Johnson', email: 'bob@aetheriatechnologies.com', role: 'Employee', phone: '2345678901' },
  { id: 'user_103', name: 'Charlie Brown', email: 'charlie@aetheriatechnologies.com', role: 'Employee', phone: '3456789012' },
  { id: 'user_104', name: 'Diana Prince', email: 'diana@aetheriatechnologies.com', role: 'Employee', phone: '4567890123' },
  { id: 'user_105', name: 'Eve Adams', email: 'eve@aetheriatechnologies.com', role: 'Employee', phone: '5678901234' }
];

// Around Connaught Place, Delhi (28.6304, 77.2177)
const dummyLocations = [
  { lat: 28.6310, lng: 77.2180 },
  { lat: 28.6295, lng: 77.2170 },
  { lat: 28.6320, lng: 77.2190 },
  { lat: 28.6280, lng: 77.2150 },
  { lat: 28.6350, lng: 77.2200 }
];

db.serialize(() => {
  // 1. Insert Profiles
  const profileStmt = db.prepare("INSERT OR REPLACE INTO profiles (id, name, email, role, is_2fa_verified, phone) VALUES (?, ?, ?, ?, ?, ?)");
  
  dummyUsers.forEach(user => {
    profileStmt.run([user.id, user.name, user.email, user.role, 1, user.phone], (err) => {
      if (err) console.error("Error inserting profile:", err);
    });
  });
  profileStmt.finalize();

  // 2. Create Active Sessions and Location Logs
  const sessionStmt = db.prepare("INSERT OR REPLACE INTO tracker_sessions (id, user_id, status, created_at) VALUES (?, ?, 'Active', datetime('now'))");
  const logStmt = db.prepare("INSERT OR REPLACE INTO tracker_location_logs (id, session_id, latitude, longitude, accuracy, timestamp, created_at) VALUES (?, ?, ?, ?, 10, datetime('now'), datetime('now'))");

  dummyUsers.forEach((user, index) => {
    const sessionId = 'ts_dummy_' + user.id;
    sessionStmt.run([sessionId, user.id], (err) => {
      if (err) console.error("Error inserting session:", err);
      else {
        const logId = 'log_dummy_' + user.id;
        const loc = dummyLocations[index];
        logStmt.run([logId, sessionId, loc.lat, loc.lng], (err) => {
          if (err) console.error("Error inserting location:", err);
        });
      }
    });
  });
  
  sessionStmt.finalize();
  logStmt.finalize();
  
  console.log("Dummy users and locations seeded successfully.");
});

db.close();
