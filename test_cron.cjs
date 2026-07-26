const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:postgres@localhost:5432/postgres' // Fallback or use env
});

// Since we are mocking the local test, let's just query the database and print the results to verify it works
async function testCron() {
  try {
    const { rows: admins } = await pool.query("SELECT email FROM profiles WHERE role IN ('Super Admin', 'Master Admin', 'Company Admin')");
    const { rows: attendanceStats } = await pool.query("SELECT status, count(*) as count FROM attendance_sessions WHERE date >= date('now','start of month') GROUP BY status");
    
    let reportText = `Month-End Attendance Summary:\n\n`;
    attendanceStats.forEach(stat => {
      reportText += `- ${stat.status}: ${stat.count}\n`;
    });

    const { rows: halfDayUsers } = await pool.query(`
      SELECT p.name, p.email, COUNT(*) as half_days
      FROM attendance_sessions s
      JOIN profiles p ON s.user_id = p.email OR s.user_id = p.id
      WHERE s.date >= date('now','start of month') AND (s.is_half_day = 1 OR s.is_half_day = 'true' OR s.status = 'Half Day')
      GROUP BY p.name, p.email
      HAVING COUNT(*) >= 3
    `);

    if (halfDayUsers.length > 0) {
      reportText += `\n⚠️ Employees with Repeated Half-Days (>= 3):\n`;
      halfDayUsers.forEach(u => {
        reportText += `- ${u.name} (${u.email}): ${u.half_days} half-days\n`;
      });
    }

    console.log("=== GENERATED REPORT TEXT ===");
    console.log(reportText);
    console.log("=============================");
    console.log("Would send to admins:", admins.map(a => a.email));

  } catch (err) {
    console.error(err);
  } finally {
    pool.end();
  }
}

testCron();
