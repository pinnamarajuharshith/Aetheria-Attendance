const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  const r = await ssh.execCommand('echo "harshith@2010" | sudo -S cloudflared tunnel route dns -f 4bc5da46-ff23-458a-b812-dca2d6e426f7 attendance.aetheriatechnologies.com');
  console.log("DNS Route Update:", r.stdout, r.stderr);
  ssh.dispose();
}
run();
