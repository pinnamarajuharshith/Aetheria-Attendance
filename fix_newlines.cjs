const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/PayrollReport.tsx');
let code = fs.readFileSync(filePath, 'utf8');

// The file is currently broken because the lines were joined with literal "\n".
// Let's first undo the damage by replacing the literal "\n" with actual newlines.
code = code.replace(/\\n/g, '\n');
fs.writeFileSync(filePath, code);

console.log('Fixed broken newlines in PayrollReport.tsx');
