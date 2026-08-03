const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();

async function run() {
  try {
    console.log('Connecting to Debian server...');
    await ssh.connect({
      host: '192.168.29.70',
      username: 'harshithvarma',
      password: 'harshith@2010'
    });
    console.log('Connected!');

    const cmds = [
      'rm -rf /home/harshithvarma/test && cp -a /home/harshithvarma/aetheria_app /home/harshithvarma/test',
      'rm -rf /home/harshithvarma/docker && cp -a /home/harshithvarma/aetheria_app /home/harshithvarma/docker',
      'rm -rf /home/harshithvarma/backup && cp -a /home/harshithvarma/aetheria_app /home/harshithvarma/backup'
    ];

    for (const cmd of cmds) {
        console.log(`Executing: ${cmd}`);
        const result = await ssh.execCommand(cmd, { cwd: '/home/harshithvarma' });
        if (result.stdout) console.log('STDOUT:', result.stdout);
        if (result.stderr) console.error('STDERR:', result.stderr);
        console.log(`Finished: ${cmd}`);
    }

    console.log('All cloning complete!');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

run();
