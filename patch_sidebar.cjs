const fs = require('fs');
let code = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');
code = code.replace(
  "{ id: 'Kiosk', icon: ScanFace, label: 'Face Kiosk Mode' }",
  "{ id: 'Violations', icon: AlertTriangle, label: 'Violations' },\n        { id: 'Kiosk', icon: ScanFace, label: 'Face Kiosk Mode' }"
);
fs.writeFileSync('src/components/Sidebar.tsx', code);
console.log('Sidebar patched');
