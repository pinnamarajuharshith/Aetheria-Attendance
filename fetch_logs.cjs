const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();

async function run() {
  await ssh.connect({
    host: '192.168.29.70',
    username: 'harshithvarma',
    password: 'harshith@2010'
  });
  
  const result = await ssh.execCommand('pm2 logs aetheria-backend --lines 50 --nostream');
  console.log(result.stdout);
  console.error(result.stderr);
  ssh.dispose();
}
run();
