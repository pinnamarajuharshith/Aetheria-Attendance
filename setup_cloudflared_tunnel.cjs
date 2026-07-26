const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();

async function run() {
  await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
  
  console.log("Checking cert.pem...");
  const r1 = await ssh.execCommand('ls -la /home/harshithvarma/.cloudflared/cert.pem');
  if(r1.stderr && r1.stderr.includes('No such file')) {
    console.error("CERT NOT FOUND:", r1.stderr);
    ssh.dispose();
    return;
  }
  
  console.log("Creating tunnel...");
  const r2 = await ssh.execCommand('cloudflared tunnel create attendance-tunnel');
  console.log(r2.stdout);
  console.error(r2.stderr);
  
  // Extract Tunnel ID from the output or use cloudflared list
  const r3 = await ssh.execCommand("cloudflared tunnel list | grep attendance-tunnel | awk '{print $1}'");
  const tunnelId = r3.stdout.trim();
  console.log("Tunnel ID:", tunnelId);
  
  if (!tunnelId) {
    console.error("Failed to get tunnel ID");
    ssh.dispose();
    return;
  }
  
  console.log("Routing DNS...");
  const r4 = await ssh.execCommand(`cloudflared tunnel route dns ${tunnelId} attendance.aetheriatechnologies.com`);
  console.log(r4.stdout);
  console.error(r4.stderr);
  
  console.log("Writing config.yml...");
  const config = `tunnel: ${tunnelId}
credentials-file: /home/harshithvarma/.cloudflared/${tunnelId}.json
ingress:
  - hostname: attendance.aetheriatechnologies.com
    service: https://192.168.29.144:5173
    originRequest:
      noTLSVerify: true
  - service: http_status:404
`;
  await ssh.execCommand(`echo "${config}" > /home/harshithvarma/.cloudflared/config.yml`);
  
  console.log("Installing service...");
  // Stop existing service if it exists
  await ssh.execCommand('echo "harshith@2010" | sudo -S systemctl stop cloudflared');
  const r5 = await ssh.execCommand('echo "harshith@2010" | sudo -S cloudflared service install');
  console.log(r5.stdout);
  console.error(r5.stderr);
  
  // If it fails because "already installed", just copy the config and start it
  // Actually cloudflared service install automatically copies config from ~/.cloudflared/config.yml to /etc/cloudflared/config.yml
  
  await ssh.execCommand('echo "harshith@2010" | sudo -S cp /home/harshithvarma/.cloudflared/config.yml /etc/cloudflared/config.yml');
  await ssh.execCommand(`echo "harshith@2010" | sudo -S cp /home/harshithvarma/.cloudflared/${tunnelId}.json /etc/cloudflared/`);
  
  console.log("Starting service...");
  await ssh.execCommand('echo "harshith@2010" | sudo -S systemctl enable cloudflared');
  const r6 = await ssh.execCommand('echo "harshith@2010" | sudo -S systemctl start cloudflared');
  console.log(r6.stdout);
  console.error(r6.stderr);
  
  console.log("Checking service status...");
  const r7 = await ssh.execCommand('echo "harshith@2010" | sudo -S systemctl status cloudflared --no-pager');
  console.log(r7.stdout);
  
  ssh.dispose();
}
run();
