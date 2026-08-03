import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  console.log("Uploading...");
  await ssh.putFile('C:/Users/DELL/Desktop/Standalone_Attendance/aetheria.db', '/home/harshithvarma/.local/share/Aetheria/aetheria.db');
  console.log('Uploaded aetheria.db');
  
  const r3 = await ssh.execCommand('pm2 restart server');
  console.log('PM2 RESTART:', r3.stdout);
  ssh.dispose();
}
run();
