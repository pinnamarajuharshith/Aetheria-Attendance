const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/PayrollReport.tsx');
let code = fs.readFileSync(filePath, 'utf8');

const lines = code.split(/\r?\n/);

let startIndex = -1;
let endIndex = -1;

for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('editingUser === p.user.email && canManagePayroll ? (')) {
        startIndex = i;
        // Now find the closing parenthesis for the ternary true branch
        for (let j = i + 1; j < lines.length; j++) {
            if (lines[j].includes(') : (')) {
                endIndex = j;
                break;
            }
        }
        break;
    }
}

if (startIndex !== -1 && endIndex !== -1) {
    const newUI = `                                      {editingUser === p.user.email && canManagePayroll ? (
                                          <div className="flex flex-col gap-2 p-3 bg-white border border-gray-200 rounded-lg w-72 absolute z-50 shadow-2xl right-10 top-10">
                                              <div className="flex justify-between items-center mb-1">
                                                <h4 className="font-bold text-sm text-gray-800">Edit Payroll</h4>
                                                <button onClick={() => setEditingUser(null)} className="text-gray-400 hover:text-red-500">✕</button>
                                              </div>
                                              <div className="flex gap-2">
                                                  <div className="flex-1">
                                                      <label className="text-[10px] font-bold text-gray-500 uppercase">Bonus (₹)</label>
                                                      <input type="number" className="w-full p-1.5 border border-gray-300 rounded text-xs bg-gray-50" value={editBonus} onChange={e => setEditBonus(parseFloat(e.target.value) || 0)} />
                                                  </div>
                                                  <div className="flex-1">
                                                      <label className="text-[10px] font-bold text-gray-500 uppercase">Deduct (₹)</label>
                                                      <input type="number" className="w-full p-1.5 border border-gray-300 rounded text-xs bg-gray-50" value={editDeduction} onChange={e => setEditDeduction(parseFloat(e.target.value) || 0)} />
                                                  </div>
                                              </div>
                                              <div className="border-t border-gray-200 pt-2 mt-1">
                                                  <label className="text-[10px] font-bold text-blue-600 mb-1 block uppercase">Manual Days Override</label>
                                                  <div className="flex gap-2">
                                                      <div className="flex-1">
                                                          <label className="text-[9px] text-gray-500 block mb-0.5">Full Days</label>
                                                          <input type="number" className="w-full p-1 border border-blue-200 rounded text-xs" value={editOverridePresent ?? ''} onChange={e => setEditOverridePresent(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                      </div>
                                                      <div className="flex-1">
                                                          <label className="text-[9px] text-gray-500 block mb-0.5">Half Days</label>
                                                          <input type="number" className="w-full p-1 border border-blue-200 rounded text-xs" value={editOverrideHalf ?? ''} onChange={e => setEditOverrideHalf(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                      </div>
                                                      <div className="flex-1">
                                                          <label className="text-[9px] text-gray-500 block mb-0.5">Absent</label>
                                                          <input type="number" className="w-full p-1 border border-blue-200 rounded text-xs" value={editOverrideAbsent ?? ''} onChange={e => setEditOverrideAbsent(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                      </div>
                                                  </div>
                                              </div>
                                              <div className="flex justify-end gap-2 mt-3">
                                                  <button onClick={() => handleSaveAdjustment(p.user.email)} className="bg-blue-600 text-white px-4 py-1.5 rounded text-xs font-bold shadow hover:bg-blue-700 w-full">Save Changes</button>
                                              </div>
                                          </div>`;
                                          
    lines.splice(startIndex, endIndex - startIndex, newUI);
    fs.writeFileSync(filePath, lines.join('\\n'));
    console.log('Successfully replaced PayrollReport UI');
} else {
    console.log('Could not find the target block');
}
