const { NodeSSH } = require('node-ssh');
const path = require('path');
const ssh = new NodeSSH();

async function run() {
  try {
    await ssh.connect({host:'192.168.29.70',username:'harshithvarma',password:'harshith@2010'});
    console.log('Connected!');
    
    const projPath = '/home/harshithvarma/aetheria_app';
    
    // Upload files
    console.log('Uploading server.js...');
    await ssh.putFile(path.join(__dirname, 'server.js'), `${projPath}/server.js`);
    console.log('Uploading schemaMigrator.js...');
    await ssh.putFile(path.join(__dirname, 'schemaMigrator.js'), `${projPath}/schemaMigrator.js`);
    console.log('Uploading App.tsx...');
    await ssh.putFile(path.join(__dirname, 'src/App.tsx'), `${projPath}/src/App.tsx`);
    console.log('Uploading Header.tsx...');
    await ssh.putFile(path.join(__dirname, 'src/components/Header.tsx'), `${projPath}/src/components/Header.tsx`);
    console.log('Uploading OfflineFallback.tsx...');
    await ssh.putFile(path.join(__dirname, 'src/components/OfflineFallback.tsx'), `${projPath}/src/components/OfflineFallback.tsx`);
    
    
    console.log('Uploading Sidebar.tsx...');
    await ssh.putFile(path.join(__dirname, 'src/components/Sidebar.tsx'), `${projPath}/src/components/Sidebar.tsx`);
    console.log('Uploading PayrollReport.tsx...');
    await ssh.putFile(path.join(__dirname, 'src/components/PayrollReport.tsx'), `${projPath}/src/components/PayrollReport.tsx`);
    console.log('Uploading AttendanceExceptionsReview.tsx...');
    await ssh.putFile(path.join(__dirname, 'src/components/AttendanceExceptionsReview.tsx'), `${projPath}/src/components/AttendanceExceptionsReview.tsx`);

    console.log('Building project on remote...');
    const r2 = await ssh.execCommand('npm run build', { cwd: projPath });
    console.log('Build Output:', r2.stdout);
    if (r2.stderr) console.error('Build Error:', r2.stderr);
    
    console.log('Restarting pm2...');
    const r3 = await ssh.execCommand('pm2 restart all || (echo "No pm2 found. Restarting server..." && killall node && npm run start &)', { cwd: projPath });
    console.log('Restart Output:', r3.stdout);
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    ssh.dispose();
  }
}
run();
