import { NodeSSH } from 'node-ssh';
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  await ssh.getFile('C:/Users/DELL/Desktop/Standalone_Attendance/aetheria.db', '/home/harshithvarma/.local/share/Aetheria/aetheria.db');
  console.log('Downloaded aetheria.db');
  ssh.dispose();
}
run();
