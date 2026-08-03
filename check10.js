import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  const script = `
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const os = require('os');
const appDataPath = process.env.APPDATA || (process.platform === "darwin" ? process.env.HOME + "/Library/Preferences" : process.env.HOME + "/.local/share");
const dbPath = path.join(appDataPath, "Aetheria", "aetheria.db");
console.log("DB PATH:", dbPath);
const db = new sqlite3.Database(dbPath);
db.all("SELECT sql FROM sqlite_master WHERE type='table'", (err, rows) => {
  if (err) console.error(err);
  else console.log("SCHEMA:", rows);
});
`;
  await ssh.execCommand(`echo "${script.replace(/"/g, '\\"')}" > /home/harshithvarma/aetheria_app/get_schema.cjs`);
  const r2 = await ssh.execCommand('node /home/harshithvarma/aetheria_app/get_schema.cjs');
  console.log('OUTPUT:', r2.stdout, r2.stderr);
  ssh.dispose();
}
run();
