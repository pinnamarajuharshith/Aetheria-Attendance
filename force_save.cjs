const fs = require('fs');

// Patch PayrollReport.tsx
let prCode = fs.readFileSync('src/components/PayrollReport.tsx', 'utf8');
const searchBodyRegex = /body:\s*JSON\.stringify\(\{\s*user_id:\s*userId,\s*month:\s*currentMonth,\s*bonus:\s*editBonus,\s*deduction:\s*editDeduction,\s*submitter_role:\s*effectiveUser\.role\s*\}\)/;
const replaceBody = `body: JSON.stringify({
                      user_id: userId,
                      month: currentMonth,
                      bonus: editBonus,
                      deduction: editDeduction,
                      submitter_role: effectiveUser.role,
                      override_present: editOverridePresent,
                      override_half: editOverrideHalf,
                      override_absent: editOverrideAbsent
                  })`;

if (searchBodyRegex.test(prCode)) {
    prCode = prCode.replace(searchBodyRegex, replaceBody);
    fs.writeFileSync('src/components/PayrollReport.tsx', prCode);
    console.log('Successfully patched PayrollReport.tsx');
} else {
    console.error('Failed to match PayrollReport body');
}


// Patch server.js
let svrCode = fs.readFileSync('server.js', 'utf8');
const searchDestructRegex = /const\s*\{\s*user_id,\s*month,\s*bonus,\s*deduction,\s*submitter_role\s*\}\s*=\s*req\.body;/;
const replaceDestruct = `const { user_id, month, bonus, deduction, submitter_role, override_present, override_half, override_absent } = req.body;`;

const searchAlterRegex = /try\s*\{\s*await\s*pool\.query\("ALTER TABLE payroll_adjustments ADD COLUMN status TEXT DEFAULT 'Approved'"\);\s*\}\s*catch\s*\(e\)\s*\{\s*\/\/\s*Ignore if column already exists\s*\}/;
const replaceAlter = `try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN status TEXT DEFAULT 'Approved'"); } catch (e) {}
      try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN override_present REAL"); } catch(e){}
      try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN override_half REAL"); } catch(e){}
      try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN override_absent REAL"); } catch(e){}`;

const searchInsertRegex = /await\s*pool\.query\(\s*`INSERT INTO payroll_adjustments \(id, user_id, month, bonus, deduction, status\)\s*VALUES \(\$1, \$2, \$3, \$4, \$5, \$6\)`,\s*\[id, user_id, month, bonus \|\| 0, deduction \|\| 0, status\],\s*\);/;
const replaceInsert = `await pool.query(
        \`INSERT INTO payroll_adjustments (id, user_id, month, bonus, deduction, status, override_present, override_half, override_absent) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)\`,
        [id, user_id, month, bonus || 0, deduction || 0, status, override_present, override_half, override_absent],
      );`;

let patchedServer = false;
if (searchDestructRegex.test(svrCode)) { svrCode = svrCode.replace(searchDestructRegex, replaceDestruct); patchedServer = true; }
if (searchAlterRegex.test(svrCode)) { svrCode = svrCode.replace(searchAlterRegex, replaceAlter); patchedServer = true; }
if (searchInsertRegex.test(svrCode)) { svrCode = svrCode.replace(searchInsertRegex, replaceInsert); patchedServer = true; }

if (patchedServer) {
    fs.writeFileSync('server.js', svrCode);
    console.log('Successfully patched server.js');
} else {
    console.error('Failed to match server.js');
}
