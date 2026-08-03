import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  const r2 = await ssh.execCommand('ls -la /home/harshithvarma/.local/share/Aetheria/');
  console.log('FILES:', r2.stdout);
  ssh.dispose();
}
run();
