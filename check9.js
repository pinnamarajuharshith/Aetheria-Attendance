import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  const r2 = await ssh.execCommand('grep -rn -A 5 "CREATE TABLE" /home/harshithvarma/aetheria_app/sqlite_schema.sql');
  console.log('TABLES:', r2.stdout);
  ssh.dispose();
}
run();
