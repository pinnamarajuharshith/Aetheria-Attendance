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
const db = new sqlite3.Database(dbPath);

const runQuery = (query) => new Promise((resolve) => {
    db.run(query, (err) => {
        if (err) resolve(err.message);
        else resolve("Success");
    });
});

async function main() {
    console.log(await runQuery(\`ALTER TABLE attendance_sessions ADD COLUMN name TEXT\`));
    console.log(await runQuery(\`ALTER TABLE attendance_sessions ADD COLUMN location TEXT\`));
    console.log(await runQuery(\`ALTER TABLE attendance_sessions ADD COLUMN lat NUMERIC\`));
    console.log(await runQuery(\`ALTER TABLE attendance_sessions ADD COLUMN lng NUMERIC\`));
    console.log(await runQuery(\`ALTER TABLE attendance_sessions ADD COLUMN is_half_day INTEGER\`));
    console.log(await runQuery(\`ALTER TABLE attendance_sessions ADD COLUMN notes TEXT\`));
    console.log(await runQuery(\`ALTER TABLE attendance_sessions ADD COLUMN break_start_time TEXT\`));
    console.log(await runQuery(\`ALTER TABLE attendance_sessions ADD COLUMN break_end_time TEXT\`));

    console.log(await runQuery(\`CREATE TABLE IF NOT EXISTS push_subscriptions (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        endpoint TEXT,
        p256dh TEXT,
        auth TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )\`));
}
main();
`;
  
  fs.writeFileSync('C:/Users/DELL/Desktop/Standalone_Attendance/fix_db2.cjs', scriptContent);
  await ssh.putFile('C:/Users/DELL/Desktop/Standalone_Attendance/fix_db2.cjs', '/home/harshithvarma/aetheria_app/fix_db2.cjs');
  const r2 = await ssh.execCommand('node /home/harshithvarma/aetheria_app/fix_db2.cjs');
  console.log('OUTPUT:', r2.stdout);
  
  ssh.dispose();
}
run();
