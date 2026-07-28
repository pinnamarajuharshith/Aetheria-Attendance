const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
async function run() {
  try {
    await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
    console.log('Connected to Debian!');
    
    // Modify config.yml to use http instead of https
    const sedCmd = 'echo "harshith@2010" | sudo -S sed -i "s|https://127.0.0.1:5173|http://127.0.0.1:5173|g" /etc/cloudflared/config.yml';
    await ssh.execCommand(sedCmd);
    
    console.log('Config updated. Restarting cloudflared...');
    const r2 = await ssh.execCommand('echo "harshith@2010" | sudo -S systemctl restart cloudflared');
    console.log('Restart Output:', r2.stdout);
    
    // Also test it locally
    const r3 = await ssh.execCommand('curl -I http://127.0.0.1:5173');
    console.log('Curl Output:', r3.stdout);
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    ssh.dispose();
  }
}
run();
