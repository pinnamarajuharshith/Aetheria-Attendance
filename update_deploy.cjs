const fs = require('fs');
let code = fs.readFileSync('direct_deploy.cjs', 'utf8');

const additionalUploads = `
    console.log('Uploading Sidebar.tsx...');
    await ssh.putFile(path.join(__dirname, 'src/components/Sidebar.tsx'), \`\${projPath}/src/components/Sidebar.tsx\`);
    console.log('Uploading PayrollReport.tsx...');
    await ssh.putFile(path.join(__dirname, 'src/components/PayrollReport.tsx'), \`\${projPath}/src/components/PayrollReport.tsx\`);
    console.log('Uploading AttendanceExceptionsReview.tsx...');
    await ssh.putFile(path.join(__dirname, 'src/components/AttendanceExceptionsReview.tsx'), \`\${projPath}/src/components/AttendanceExceptionsReview.tsx\`);
`;

if (!code.includes('Sidebar.tsx')) {
    code = code.replace(
        "console.log('Building project on remote...');",
        additionalUploads + "\n    console.log('Building project on remote...');"
    );
    fs.writeFileSync('direct_deploy.cjs', code);
    console.log('Deploy script updated');
}
