const { NodeSSH } = require('node-ssh');
const ssh = new NodeSSH();
async function run() {
  try {
    await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
    console.log('Connected!');
    
    // Find the project directory by looking for package.json or LoginScreen.tsx
    const r1 = await ssh.execCommand('find /home/harshithvarma -name "LoginScreen.tsx" -type f -print -quit 2>/dev/null');
    console.log('LoginScreen Path:', r1.stdout);
    
    if (r1.stdout) {
      const projPath = r1.stdout.replace('/src/components/LoginScreen.tsx', '').trim();
      console.log('Project Path:', projPath);
      
      const cmd = 'cd ' + projPath + ' && git remote -v && git status && git branch -a && git pull && npm run build';
      console.log('Running cmd:', cmd);
      
      const r2 = await ssh.execCommand(cmd);
      console.log('Build Output:', r2.stdout);
      if (r2.stderr) console.error('Build Error:', r2.stderr);
      
      const r3 = await ssh.execCommand('pm2 restart all || (echo "No pm2 found. Restarting server..." && killall node && npm run start &)', { cwd: projPath });
      console.log('Restart Output:', r3.stdout);
    } else {
      console.log('Could not find LoginScreen.tsx in /home/harshithvarma');
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    ssh.dispose();
  }
}
run();
