const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
async function run() {
  try {
    await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
    console.log('Connected to Debian!');
    
    console.log('Starting cloudflared service...');
    const r1 = await ssh.execCommand('echo "harshith@2010" | sudo -S systemctl restart cloudflared');
    console.log('Restart Output:', r1.stdout);
    if (r1.stderr) console.error('Restart Error (ignore sudo warning):', r1.stderr);
    
    console.log('Checking tunnel status...');
    const r2 = await ssh.execCommand('echo "harshith@2010" | sudo -S systemctl status cloudflared --no-pager');
    console.log('Status:', r2.stdout);
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    ssh.dispose();
  }
}
run();
