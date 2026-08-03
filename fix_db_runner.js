import { NodeSSH } from 'node-ssh';
import fs from 'fs';
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  
  const scriptContent = `
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const os = require('os');
const appDataPath = process.env.APPDATA || (process.platform === "darwin" ? process.env.HOME + "/Library/Preferences" : process.env.HOME + "/.local/share");
const dbPath = path.join(appDataPath, "Aetheria", "aetheria.db");
console.log("DB PATH:", dbPath);
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // Add missing columns to attendance_sessions
    db.run(\`ALTER TABLE attendance_sessions ADD COLUMN name TEXT\`, (err) => { if(err) console.log(err.message); else console.log('Added name'); });
    db.run(\`ALTER TABLE attendance_sessions ADD COLUMN location TEXT\`, (err) => { if(err) console.log(err.message); else console.log('Added location'); });
    db.run(\`ALTER TABLE attendance_sessions ADD COLUMN lat NUMERIC\`, (err) => { if(err) console.log(err.message); else console.log('Added lat'); });
    db.run(\`ALTER TABLE attendance_sessions ADD COLUMN lng NUMERIC\`, (err) => { if(err) console.log(err.message); else console.log('Added lng'); });
    db.run(\`ALTER TABLE attendance_sessions ADD COLUMN is_half_day INTEGER\`, (err) => { if(err) console.log(err.message); else console.log('Added is_half_day'); });
    db.run(\`ALTER TABLE attendance_sessions ADD COLUMN notes TEXT\`, (err) => { if(err) console.log(err.message); else console.log('Added notes'); });
    db.run(\`ALTER TABLE attendance_sessions ADD COLUMN break_start_time TEXT\`, (err) => { if(err) console.log(err.message); else console.log('Added break_start_time'); });
    db.run(\`ALTER TABLE attendance_sessions ADD COLUMN break_end_time TEXT\`, (err) => { if(err) console.log(err.message); else console.log('Added break_end_time'); });

    // Create push_subscriptions table
    db.run(\`CREATE TABLE IF NOT EXISTS push_subscriptions (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        endpoint TEXT,
        p256dh TEXT,
        auth TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )\`, (err) => {
        if (err) console.error("Error creating push_subscriptions:", err.message);
        else console.log("Created push_subscriptions table");
    });
});
`;
  
  fs.writeFileSync('C:/Users/DELL/Desktop/Standalone_Attendance/fix_db.cjs', scriptContent);
  await ssh.putFile('C:/Users/DELL/Desktop/Standalone_Attendance/fix_db.cjs', '/home/harshithvarma/aetheria_app/fix_db.cjs');
  const r2 = await ssh.execCommand('node /home/harshithvarma/aetheria_app/fix_db.cjs');
  console.log('OUTPUT:', r2.stdout);
  if(r2.stderr) console.log('ERROR:', r2.stderr);
  
  // Also restart pm2 server so it picks up the fix (though it's not strictly necessary for db schema changes, it ensures clean state)
  const r3 = await ssh.execCommand('pm2 restart server');
  console.log('PM2 RESTART:', r3.stdout);
  ssh.dispose();
}
run();
