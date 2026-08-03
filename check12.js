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
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) { console.error("ERR:", err); return; }
  db.all("SELECT sql FROM sqlite_master WHERE type='table'", (err, rows) => {
    if (err) console.error("ERR2:", err);
    else {
      console.log("TABLES:");
      rows.forEach(r => console.log(r.sql));
    }
  });
});
`;
  
  fs.writeFileSync('C:/Users/DELL/Desktop/Standalone_Attendance/get_schema2.cjs', scriptContent);
  await ssh.putFile('C:/Users/DELL/Desktop/Standalone_Attendance/get_schema2.cjs', '/home/harshithvarma/aetheria_app/get_schema2.cjs');
  const r2 = await ssh.execCommand('node /home/harshithvarma/aetheria_app/get_schema2.cjs');
  console.log('OUTPUT:', r2.stdout);
  if(r2.stderr) console.log('ERROR:', r2.stderr);
  ssh.dispose();
}
run();
