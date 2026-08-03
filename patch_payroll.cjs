const fs = require('fs');
let code = fs.readFileSync('src/components/PayrollReport.tsx', 'utf8');

// Add states for overrides
code = code.replace(
    "const [editBonus, setEditBonus] = useState(0);\n    const [editDeduction, setEditDeduction] = useState(0);",
    "const [editBonus, setEditBonus] = useState(0);\n    const [editDeduction, setEditDeduction] = useState(0);\n    const [editOverridePresent, setEditOverridePresent] = useState<number | null>(null);\n    const [editOverrideHalf, setEditOverrideHalf] = useState<number | null>(null);\n    const [editOverrideAbsent, setEditOverrideAbsent] = useState<number | null>(null);"
);

// Populate state when opening edit modal
code = code.replace(
    "setEditBonus(existing?.bonus || 0);\n                                            setEditDeduction(existing?.deduction || 0);",
    "setEditBonus(existing?.bonus || 0);\n                                            setEditDeduction(existing?.deduction || 0);\n                                            setEditOverridePresent(existing?.override_present ?? null);\n                                            setEditOverrideHalf(existing?.override_half ?? null);\n                                            setEditOverrideAbsent(existing?.override_absent ?? null);"
);

// Save state on submit
code = code.replace(
    "existing.bonus = editBonus;",
    "existing.bonus = editBonus;\n                existing.override_present = editOverridePresent;\n                existing.override_half = editOverrideHalf;\n                existing.override_absent = editOverrideAbsent;"
);
code = code.replace(
    "localAdj.push({ user_id: userId, month: currentMonth, bonus: editBonus, deduction: editDeduction });",
    "localAdj.push({ user_id: userId, month: currentMonth, bonus: editBonus, deduction: editDeduction, override_present: editOverridePresent, override_half: editOverrideHalf, override_absent: editOverrideAbsent });"
);

// Calculate days in fetchPayrollData loop
code = code.replace(
    "presentDays: userSessions.filter(s => s.status === 'Present').length,",
    "presentDays: adjustments.find(a => a.user_id === user.email)?.override_present ?? userSessions.filter(s => s.status === 'Present').length,"
);
code = code.replace(
    "halfDays: userSessions.filter(s => s.status === 'Half Day').length,",
    "halfDays: adjustments.find(a => a.user_id === user.email)?.override_half ?? userSessions.filter(s => s.status === 'Half Day').length,"
);
code = code.replace(
    "absentDays: userSessions.filter(s => s.status === 'Absent').length,",
    "absentDays: adjustments.find(a => a.user_id === user.email)?.override_absent ?? userSessions.filter(s => s.status === 'Absent').length,"
);

// Calculate days in exportAllPayslips loop
code = code.replace(
    "const presentDays = userSessions.filter(s => s.status === 'Present').length;",
    "const presentDays = adjustments.find(a => a.user_id === user.email)?.override_present ?? userSessions.filter(s => s.status === 'Present').length;"
);
code = code.replace(
    "const halfDays = userSessions.filter(s => s.status === 'Half Day').length;",
    "const halfDays = adjustments.find(a => a.user_id === user.email)?.override_half ?? userSessions.filter(s => s.status === 'Half Day').length;"
);


// Add inputs to modal UI
const modalUI = `
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium mb-1">Bonus (₹)</label>
                                                <input type="number" className="w-full border p-2 rounded" value={editBonus} onChange={e => setEditBonus(Number(e.target.value))} />
                                            </div>
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium mb-1">Deductions (₹)</label>
                                                <input type="number" className="w-full border p-2 rounded" value={editDeduction} onChange={e => setEditDeduction(Number(e.target.value))} />
                                            </div>
`;

const newModalUI = `
                                            <div className="mb-4 grid grid-cols-2 gap-4">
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
                                                        <label className="block text-xs font-medium mb-1 text-blue-800">Present</label>
                                                        <input type="number" className="w-full border-blue-200 p-1.5 rounded text-sm" value={editOverridePresent ?? ''} onChange={e => setEditOverridePresent(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium mb-1 text-blue-800">Half</label>
                                                        <input type="number" className="w-full border-blue-200 p-1.5 rounded text-sm" value={editOverrideHalf ?? ''} onChange={e => setEditOverrideHalf(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium mb-1 text-blue-800">Absent</label>
                                                        <input type="number" className="w-full border-blue-200 p-1.5 rounded text-sm" value={editOverrideAbsent ?? ''} onChange={e => setEditOverrideAbsent(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                    </div>
                                                </div>
                                            </div>
`;

code = code.replace(modalUI, newModalUI);

fs.writeFileSync('src/components/PayrollReport.tsx', code);
console.log('PayrollReport patched');
