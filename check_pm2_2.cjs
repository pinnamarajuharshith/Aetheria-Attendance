const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
async function run() {
  try {
    await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
    const r1 = await ssh.execCommand('pm2 describe 2 && pm2 describe 3');
    console.log(r1.stdout);
  } catch (err) {} finally { ssh.dispose(); }
}
run();
