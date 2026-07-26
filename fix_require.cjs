const fs = require('fs');
const file = 'server.js';
let content = fs.readFileSync(file, 'utf8');
content = content.replace("require('nodemailer')", "nodemailer");
fs.writeFileSync(file, content);
