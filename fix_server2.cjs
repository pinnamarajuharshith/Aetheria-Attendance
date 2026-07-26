const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'server.js');
let content = fs.readFileSync(filePath, 'utf8');

const markerStart = "          subject: `Aetheria System Report - ${today.toLocaleString('default', { month: 'long', year: 'numeric' })}`,";
const markerEnd = "    if (!matchedProfile) {";

const startIndex = content.indexOf(markerStart);
const endIndex = content.indexOf(markerEnd);

if (startIndex !== -1 && endIndex !== -1) {
  const newContent = content.substring(0, startIndex + markerStart.length) +
    "\n          text: reportText,\n" +
    "          html: `<p><strong>Aetheria Automated Admin Report</strong></p><pre>${reportText}</pre>`\n" +
    "        });\n" +
    "      }\n" +
    "    }\n" +
    "    console.log('[CRON] Month-end admin reports dispatched successfully.');\n" +
    "  } catch (err) {\n" +
    "    console.error('[CRON] Automation Error:', err);\n" +
    "  }\n" +
    "});\n" +
    "\n" +
    "// --- BULK USER UPLOAD WITH SUBSCRIPTION LIMIT CHECK ---\n" +
    "app.post('/api/profiles/bulk', async (req, res) => {\n" +
    "  const { users } = req.body;\n" +
    "  try {\n" +
    "    // Check Subscription Limit\n" +
    "    const { rows: subs } = await pool.query('SELECT max_users FROM client_subscriptions LIMIT 1');\n" +
    "    const maxUsers = subs.length > 0 ? subs[0].max_users : 50;\n" +
    "\n" +
    "    const { rows: currentUsers } = await pool.query('SELECT count(*) as count FROM profiles');\n" +
    "    const currentCount = currentUsers[0].count;\n" +
    "\n" +
    "    if (currentCount + users.length > maxUsers) {\n" +
    "      return res.status(403).json({ \n" +
    "        success: false, \n" +
    "        error: `Subscription limit exceeded. You can only add ${Math.max(0, maxUsers - currentCount)} more users. Your plan limit is ${maxUsers}.` \n" +
    "      });\n" +
    "    }\n" +
    "\n" +
    "    // Insert Users\n" +
    "    for (const user of users) {\n" +
    "      const id = crypto.randomUUID();\n" +
    "      await pool.query(\n" +
    "        `INSERT INTO profiles (id, email, name, role, department, office, salary, approval_status) \n" +
    "         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,\n" +
    "        [id, user.email, user.name, user.role || 'Employee', user.department || '', user.office || user.location || '', user.salary || 0, 'Approved']\n" +
    "      );\n" +
    "    }\n" +
    "\n" +
    "    res.json({ success: true, imported: users.length });\n" +
    "  } catch (err) {\n" +
    "    console.error('Bulk Upload Error:', err);\n" +
    "    res.status(500).json({ success: false, error: err.message });\n" +
    "  }\n" +
    "});\n" +
    "\n" +
    "// --- PAYROLL ACCOUNTANT HIERARCHY CONSTRAINTS ---\n" +
    "app.post('/api/payroll/submit', async (req, res) => {\n" +
    "  const { user_id, month, bonus, deduction, submitter_role } = req.body;\n" +
    "  try {\n" +
    "    let status = 'Approved';\n" +
    "    \n" +
    "    // Constraint: Accountants cannot approve bonuses > 1000 without Admin approval\n" +
    "    if (submitter_role === 'Accountant' && parseFloat(bonus || 0) > 1000) {\n" +
    "      status = 'Pending Admin Approval';\n" +
    "    }\n" +
    "\n" +
    "    const id = crypto.randomUUID();\n" +
    "    await pool.query(\n" +
    "      `INSERT INTO payroll_adjustments (id, user_id, month, bonus, deduction, status) \n" +
    "       VALUES ($1, $2, $3, $4, $5, $6)`,\n" +
    "      [id, user_id, month, bonus || 0, deduction || 0, status]\n" +
    "    );\n" +
    "\n" +
    "    res.json({ success: true, status, message: status === 'Approved' ? 'Payroll adjustment saved.' : 'Adjustment submitted for Admin approval due to limit breach.' });\n" +
    "  } catch (err) {\n" +
    "    console.error('Payroll Submission Error:', err);\n" +
    "    res.status(500).json({ success: false, error: err.message });\n" +
    "  }\n" +
    "});\n" +
    "\n" +
    "// --- KIOSK HYBRID CHECK-IN ENDPOINTS ---\n" +
    "app.post('/api/kiosk-checkin', async (req, res) => {\n" +
    "  try {\n" +
    "    const { email, photoBase64 } = req.body;\n" +
    "    \n" +
    "    const result = await pool.query('SELECT * FROM public.profiles WHERE email ILIKE $1', [email]);\n" +
    "    const matchedProfile = result.rows[0];\n" +
    "\n" +
    content.substring(endIndex);

  fs.writeFileSync(filePath, newContent, 'utf8');
  console.log("Successfully fixed server.js");
} else {
  console.log("Could not find markers!");
  console.log("Start: ", startIndex);
  console.log("End: ", endIndex);
}
