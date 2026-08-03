import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  const r = await ssh.execCommand('pm2 env server | grep "PM2" -A 20');
  console.log(r.stdout);
  
  const r2 = await ssh.execCommand('ls -la /home/harshithvarma/aetheria_app/');
  console.log('FILES:', r2.stdout);
  ssh.dispose();
}
run();
