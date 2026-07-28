const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
async function run() {
  try {
    await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
    console.log('Connected to Debian!');
    
    console.log('Checking pm2 status...');
    const r1 = await ssh.execCommand('pm2 status');
    console.log(r1.stdout);
    
    console.log('Checking pm2 logs...');
    const r2 = await ssh.execCommand('pm2 logs --lines 20 --nostream');
    console.log(r2.stdout);
    if (r2.stderr) console.error(r2.stderr);

    console.log('Checking what is listening on port 5173...');
    const r3 = await ssh.execCommand('sudo -S lsof -i :5173');
    console.log(r3.stdout);
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    ssh.dispose();
  }
}
run();
