const { NodeSSH } = require('node-ssh');
const fs = require('fs');
const ssh = new NodeSSH();
async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  const r1 = await ssh.execCommand('echo "harshith@2010" | sudo -S journalctl -u cloudflared -n 100 --no-pager | grep -i "ERR\\|error\\|502"');
  fs.writeFileSync('tunnel_errs.txt', r1.stdout + "\n" + r1.stderr);
  
  // also let's just make the config super simple and restart it
  const config = `tunnel: 4bc5da46-ff23-458a-b812-dca2d6e426f7
credentials-file: /home/harshithvarma/.cloudflared/4bc5da46-ff23-458a-b812-dca2d6e426f7.json
ingress:
  - hostname: attendance.aetheriatechnologies.com
    service: https://127.0.0.1:5173
    originRequest:
      noTLSVerify: true
  - service: http_status:404
`;
  await ssh.execCommand(`echo "harshith@2010" | sudo -S bash -c 'cat > /etc/cloudflared/config.yml <<EOF\n${config}\nEOF'`);
  await ssh.execCommand('echo "harshith@2010" | sudo -S systemctl restart cloudflared');

  ssh.dispose();
}
run();
