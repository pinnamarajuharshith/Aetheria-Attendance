import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  const r2 = await ssh.execCommand('sqlite3 /home/harshithvarma/.local/share/Aetheria/aetheria.db "SELECT name FROM sqlite_master WHERE type=\'table\';"');
  console.log('TABLES:', r2.stdout);
  ssh.dispose();
}
run();
