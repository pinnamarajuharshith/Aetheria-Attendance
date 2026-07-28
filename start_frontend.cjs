const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
async function run() {
  try {
    await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
    console.log('Connected to Debian!');
    
    // Start PM2 static server for the frontend on port 5173
    const r1 = await ssh.execCommand('pm2 serve dist 5173 --name "frontend" --spa', { cwd: '/home/harshithvarma/aetheria_app' });
    console.log(r1.stdout);
    if (r1.stderr) console.error(r1.stderr);
    
    // Save PM2 configuration
    await ssh.execCommand('pm2 save');
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    ssh.dispose();
  }
}
run();
