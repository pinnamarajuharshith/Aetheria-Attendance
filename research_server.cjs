const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();

async function run() {
  try {
    await ssh.connect({
      host: '192.168.29.70',
      username: 'harshithvarma',
      password: 'harshith@2010'
    });

    // Check PM2 processes
    const pm2 = await ssh.execCommand('pm2 list');
    console.log('PM2 LIST:\n', pm2.stdout);

    // Check NGINX configs
    const nginx = await ssh.execCommand('ls -l /etc/nginx/sites-enabled/');
    console.log('NGINX SITES:\n', nginx.stdout);
    
    // Check main nginx config if it exists
    const nginxMain = await ssh.execCommand('cat /etc/nginx/sites-enabled/default || cat /etc/nginx/sites-enabled/aetheria');
    console.log('NGINX MAIN CONF:\n', nginxMain.stdout);

    // Check ports in use
    const ports = await ssh.execCommand('sudo ss -tuln | grep -E ":80|:443|:5000|:5001"');
    console.log('PORTS IN USE:\n', ports.stdout);

    // Check existing .env
    const env = await ssh.execCommand('cat /home/harshithvarma/test/.env');
    console.log('TEST ENV:\n', env.stdout);

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}
run();
