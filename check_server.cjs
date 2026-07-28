const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
async function run() {
  try {
    await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
    const r1 = await ssh.execCommand('cat /home/harshithvarma/aetheria_app/server.js | head -n 50');
    console.log(r1.stdout);
  } catch (err) {} finally { ssh.dispose(); }
}
run();
