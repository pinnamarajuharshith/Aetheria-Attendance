const fs = require('fs');

// 1. Sidebar.tsx
let sidebarCode = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');
sidebarCode = sidebarCode.replace(
    "const role = userRole || '';",
    "const role = userRole ? userRole.replace(/\\b([a-z])/g, (match) => match.toUpperCase()) : '';"
);
fs.writeFileSync('src/components/Sidebar.tsx', sidebarCode);
console.log('Sidebar.tsx patched for case insensitivity');

// 2. AttendanceExceptionsReview.tsx
let reviewCode = fs.readFileSync('src/components/AttendanceExceptionsReview.tsx', 'utf8');
reviewCode = reviewCode.replace(/Approve \(Present\)/g, 'Approve as Full Day');
reviewCode = reviewCode.replace(/Approve as Present \(Full Day\)/g, 'Approve as Full Day');
fs.writeFileSync('src/components/AttendanceExceptionsReview.tsx', reviewCode);
console.log('AttendanceExceptionsReview.tsx patched for Full Day terminology');

// 3. PayrollReport.tsx
let payrollCode = fs.readFileSync('src/components/PayrollReport.tsx', 'utf8');
payrollCode = payrollCode.replace(/Present Days/g, 'Full Days');

// Ensure the new edit overrides UI is actually added properly
const searchUI = `<div className="flex items-center gap-2">
                                                <span className="text-green-600">+₹{p.bonus}</span>
                                                <span className="text-red-500">-₹{p.deduction}</span>
                                                {canManagePayroll && (
                                                    <button 
                                                        onClick={() => {
                                                            setEditingUser(p.user.email);
                                                            const existing = adjustments.find(a => a.user_id === p.user.email);
                                                            setEditBonus(existing?.bonus || 0);
                                                            setEditDeduction(existing?.deduction || 0);`;
                                                            
const replacementUI = `<div className="flex items-center gap-2">
                                                <span className="text-green-600">+₹{p.bonus}</span>
                                                <span className="text-red-500">-₹{p.deduction}</span>
                                                {canManagePayroll && (
                                                    <button 
                                                        onClick={() => {
                                                            setEditingUser(p.user.email);
                                                            const existing = adjustments.find(a => a.user_id === p.user.email);
                                                            setEditBonus(existing?.bonus || 0);
                                                            setEditDeduction(existing?.deduction || 0);
                                                            setEditOverridePresent(existing?.override_present ?? null);
                                                            setEditOverrideHalf(existing?.override_half ?? null);
                                                            setEditOverrideAbsent(existing?.override_absent ?? null);`;

if (payrollCode.includes(searchUI)) {
    payrollCode = payrollCode.replace(searchUI, replacementUI);
} else {
    console.log('Could not find searchUI in PayrollReport.tsx');
}

const modalInputSearch = `<div className="mb-4">
                                              <label className="block text-sm font-medium mb-1">Bonus (₹)</label>
                                              <input 
                                                  type="number" 
                                                  className="w-full border p-2 rounded"
                                                  value={editBonus}
                                                  onChange={e => setEditBonus(Number(e.target.value))}
                                              />
                                          </div>
                                          <div className="mb-4">
                                              <label className="block text-sm font-medium mb-1">Deductions (₹)</label>
                                              <input 
                                                  type="number" 
                                                  className="w-full border p-2 rounded"
                                                  value={editDeduction}
                                                  onChange={e => setEditDeduction(Number(e.target.value))}
                                              />
                                          </div>`;
                                          
const modalInputReplace = `<div className="mb-4 grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Bonus (₹)</label>
                                                    <input type="number" className="w-full border p-2 rounded" value={editBonus} onChange={e => setEditBonus(Number(e.target.value))} />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Deductions (₹)</label>
                                                    <input type="number" className="w-full border p-2 rounded" value={editDeduction} onChange={e => setEditDeduction(Number(e.target.value))} />
                                                </div>
                                            </div>
                                            <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                                <h4 className="font-semibold text-blue-900 text-sm mb-3">Manual Day Overrides (Leave blank for auto)</h4>
                                                <div className="grid grid-cols-3 gap-2">
                                                    <div>
                                                        <label className="block text-xs font-medium mb-1 text-blue-800">Full Days</label>
                                                        <input type="number" className="w-full border-blue-200 p-1.5 rounded text-sm" value={editOverridePresent ?? ''} onChange={e => setEditOverridePresent(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium mb-1 text-blue-800">Half Days</label>
                                                        <input type="number" className="w-full border-blue-200 p-1.5 rounded text-sm" value={editOverrideHalf ?? ''} onChange={e => setEditOverrideHalf(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium mb-1 text-blue-800">Absent</label>
                                                        <input type="number" className="w-full border-blue-200 p-1.5 rounded text-sm" value={editOverrideAbsent ?? ''} onChange={e => setEditOverrideAbsent(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                    </div>
                                                </div>
                                            </div>`;

if (payrollCode.includes(modalInputSearch)) {
    payrollCode = payrollCode.replace(modalInputSearch, modalInputReplace);
} else {
    console.log('Could not find modalInputSearch in PayrollReport.tsx');
}

fs.writeFileSync('src/components/PayrollReport.tsx', payrollCode);
console.log('PayrollReport.tsx patched for UI inputs and Full Day terminology');
