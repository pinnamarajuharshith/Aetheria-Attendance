const fs = require('fs');

// 1. Patch PayrollReport.tsx
let prCode = fs.readFileSync('src/components/PayrollReport.tsx', 'utf8');
const searchBody = `body: JSON.stringify({
                      user_id: userId,
                      month: currentMonth,
                      bonus: editBonus,
                      deduction: editDeduction,
                      submitter_role: effectiveUser.role
                  })`;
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
prCode = prCode.replace(searchBody, replaceBody);
fs.writeFileSync('src/components/PayrollReport.tsx', prCode);
console.log('Patched PayrollReport.tsx');

// 2. Patch server.js
let svrCode = fs.readFileSync('server.js', 'utf8');

const searchDestruct = `const { user_id, month, bonus, deduction, submitter_role } = req.body;`;
const replaceDestruct = `const { user_id, month, bonus, deduction, submitter_role, override_present, override_half, override_absent } = req.body;`;

const searchAlter = `try {
          await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN status TEXT DEFAULT 'Approved'");
      } catch (e) {
          // Ignore if column already exists
      }`;
const replaceAlter = `try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN status TEXT DEFAULT 'Approved'"); } catch (e) {}
      try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN override_present REAL"); } catch(e){}
      try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN override_half REAL"); } catch(e){}
      try { await pool.query("ALTER TABLE payroll_adjustments ADD COLUMN override_absent REAL"); } catch(e){}`;

const searchInsert = `await pool.query(
        \`INSERT INTO payroll_adjustments (id, user_id, month, bonus, deduction, status) 
         VALUES ($1, $2, $3, $4, $5, $6)\`,
        [id, user_id, month, bonus || 0, deduction || 0, status],
      );`;
const replaceInsert = `await pool.query(
        \`INSERT INTO payroll_adjustments (id, user_id, month, bonus, deduction, status, override_present, override_half, override_absent) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)\`,
        [id, user_id, month, bonus || 0, deduction || 0, status, override_present, override_half, override_absent],
      );`;

svrCode = svrCode.replace(searchDestruct, replaceDestruct);
svrCode = svrCode.replace(searchAlter, replaceAlter);
svrCode = svrCode.replace(searchInsert, replaceInsert);
fs.writeFileSync('server.js', svrCode);
console.log('Patched server.js');
