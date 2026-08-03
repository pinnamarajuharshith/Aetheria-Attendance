const fs = require('fs');

// 1. Fix roles initialization in App.tsx
let appCode = fs.readFileSync('src/App.tsx', 'utf8');
appCode = appCode.replace(
    "const [roles, setRoles] = useState<string[]>([]);",
    "const [roles, setRoles] = useState<string[]>(['Super Admin', 'Master Admin', 'Company Admin', 'Admin', 'HR', 'Manager', 'Employee']);"
);
// Fix the fetch to merge custom roles
appCode = appCode.replace(
    "if (r) setRoles(r.map((role: any) => role.name));",
    "if (r) { const custom = r.map((role: any) => role.name); setRoles([...new Set(['Super Admin', 'Master Admin', 'Company Admin', 'Admin', 'HR', 'Manager', 'Employee', ...custom])]); }"
);
fs.writeFileSync('src/App.tsx', appCode);

// 2. Fix PDF generation holiday inclusion in PayrollReport.tsx
let payrollCode = fs.readFileSync('src/components/PayrollReport.tsx', 'utf8');
const searchPdfLogic = `const totalPayableDays = presentDays + (halfDays * 0.5);`;
const replacePdfLogic = `const holidays = payrollData.find(p => p.user.email === user.email)?.holidays || 0;
              const totalPayableDays = presentDays + (halfDays * 0.5) + holidays;`;

if (payrollCode.includes(searchPdfLogic)) {
    payrollCode = payrollCode.replace(searchPdfLogic, replacePdfLogic);
    fs.writeFileSync('src/components/PayrollReport.tsx', payrollCode);
    console.log('Fixed PDF logic');
} else {
    console.log('Could not find searchPdfLogic');
}
