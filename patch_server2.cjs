const fs = require('fs');
let code = fs.readFileSync('server.js', 'utf8');
code = code.replace(/webpush\.sendNotification\(pushSubscription, payload\)\.catch\(\(err\) => \{\s*console\.error\("Push Error:", err\);\s*\}\);/g, 'sendWebPush(pushSubscription, payload);');
code = code.replace(/webpush\.sendNotification\(pushSubscription, payload\)\.catch\(\(err\) => console\.error\("Push failed:", err\)\);/g, 'sendWebPush(pushSubscription, payload);');
code = code.replace(/webpush\s*\n\s*\.sendNotification\(pushSubscription, payload\)\s*\n\s*\.catch\(\(err\) => console\.error\("Push failed:", err\)\);/g, 'sendWebPush(pushSubscription, payload);');
fs.writeFileSync('server.js', code);
console.log('Replaced webpush calls successfully!');
