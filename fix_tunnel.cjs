const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  console.log("Connected!");
  const r1 = await ssh.execCommand('echo "harshith@2010" | sudo -S cloudflared tunnel list');
  console.log("Tunnels:", r1.stdout);
  
  const r2 = await ssh.execCommand('curl -I -k https://127.0.0.1:5173');
  console.log("Curl HTTPS:", r2.stdout);
  
  const r3 = await ssh.execCommand('curl -I -k http://127.0.0.1:5173');
  console.log("Curl HTTP:", r3.stdout);
  
  const r4 = await ssh.execCommand('echo "harshith@2010" | sudo -S journalctl -u cloudflared -n 50 --no-pager');
  console.log("Logs:", r4.stdout);

  ssh.dispose();
}
run();
