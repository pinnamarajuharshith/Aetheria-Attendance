import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  const r = await ssh.execCommand('sqlite3 /home/harshithvarma/aetheria_app/aetheria.db ".schema attendance_sessions"');
  console.log('SCHEMA ATT aetheria.db:', r.stdout);
  
  const r2 = await ssh.execCommand('sqlite3 /home/harshithvarma/aetheria_app/aetheria.db ".schema push_subscriptions"');
  console.log('SCHEMA PUSH aetheria.db:', r2.stdout);
  ssh.dispose();
}
run();
