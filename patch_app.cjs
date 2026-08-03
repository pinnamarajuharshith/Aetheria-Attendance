const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Ensure import exists
if (!code.includes('import AttendanceExceptionsReview from')) {
    code = code.replace(
        "import PerformanceReview from './components/PerformanceReview';",
        "import PerformanceReview from './components/PerformanceReview';\nimport AttendanceExceptionsReview from './components/AttendanceExceptionsReview';"
    );
}

// Add routing
if (!code.includes("case 'Violations':")) {
    code = code.replace(
        "case 'Performance':",
        "case 'Violations':\n          return <AttendanceExceptionsReview currentUser={currentUser} attendanceSessions={attendanceSessions} employees={employees} shifts={[]} />;\n        case 'Performance':"
    );
}

fs.writeFileSync('src/App.tsx', code);
console.log('App routing patched');
