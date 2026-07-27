const { NodeSSH } = require('node-ssh');
const fs = require('fs');
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  const r1 = await ssh.execCommand('echo "harshith@2010" | sudo -S cloudflared tunnel list');
  const r2 = await ssh.execCommand('echo "harshith@2010" | sudo -S cloudflared tunnel route dns 4bc5da46-ff23-458a-b812-dca2d6e426f7 attendance.aetheriatechnologies.com -f');
  const r3 = await ssh.execCommand('curl -I -k https://127.0.0.1:5173');
  const r4 = await ssh.execCommand('curl -I -k http://127.0.0.1:5173');
  fs.writeFileSync('tunnel_diag.txt', `Tunnels:\n${r1.stdout}\n\nRoute:\n${r2.stdout}\n${r2.stderr}\n\nCurl HTTPS:\n${r3.stdout}\n${r3.stderr}\n\nCurl HTTP:\n${r4.stdout}\n${r4.stderr}`);
  ssh.dispose();
}
run();
