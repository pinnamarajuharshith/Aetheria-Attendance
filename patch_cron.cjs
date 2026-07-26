const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'server.js');
let content = fs.readFileSync(filePath, 'utf8');

const anchor = "    attendanceStats.forEach(stat => {\n      reportText += `- ${stat.status}: ${stat.count}\\n`;\n    });";

const insertion = `
    const { rows: halfDayUsers } = await pool.query(\`
      SELECT p.name, p.email, COUNT(*) as half_days
      FROM attendance_sessions s
      JOIN profiles p ON s.user_id = p.email OR s.user_id = p.id
      WHERE s.date >= date('now','start of month') AND (s.is_half_day = 1 OR s.is_half_day = 'true' OR s.status = 'Half Day')
      GROUP BY p.name, p.email
      HAVING COUNT(*) >= 3
    \`);

    if (halfDayUsers.length > 0) {
      reportText += \`\\n⚠️ Employees with Repeated Half-Days (>= 3):\\n\`;
      halfDayUsers.forEach(u => {
        reportText += \`- \${u.name} (\${u.email}): \${u.half_days} half-days\\n\`;
      });
    }
`;

if (content.includes(anchor)) {
    const newContent = content.replace(anchor, anchor + "\n" + insertion);
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log("Successfully updated server.js CRON job.");
} else {
    console.log("Anchor not found in server.js!");
}
