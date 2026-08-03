const fs = require('fs');
let code = fs.readFileSync('src/components/PayrollReport.tsx', 'utf8');

const oldUI = `{editingUser === p.user.email && canManagePayroll ? (
                                          <div className="flex gap-2 items-center">
                                              <input
                                                  type="number"
                                                  className="w-20 p-1 border rounded text-xs"
                                                  placeholder="Bonus"
                                                  value={editBonus}
                                                  onChange={e => setEditBonus(parseFloat(e.target.value))}
                                              />
                                              <input
                                                  type="number"
                                                  className="w-20 p-1 border rounded text-xs"
                                                  placeholder="Deduct"
                                                  value={editDeduction}
                                                  onChange={e => setEditDeduction(parseFloat(e.target.value))}
                                              />
                                              <button onClick={() => handleSaveAdjustment(p.user.email)} className="text-green-600 text-xs font-bold">Save</button>
                                          </div>`;

const newUI = `{editingUser === p.user.email && canManagePayroll ? (
                                          <div className="flex flex-col gap-2 p-2 bg-gray-50 border rounded-lg w-64 absolute z-50 shadow-xl right-10">
                                              <div className="flex gap-2">
                                                  <div className="flex-1">
                                                      <label className="text-[10px] font-bold text-gray-500">Bonus</label>
                                                      <input type="number" className="w-full p-1 border rounded text-xs" value={editBonus} onChange={e => setEditBonus(parseFloat(e.target.value))} />
                                                  </div>
                                                  <div className="flex-1">
                                                      <label className="text-[10px] font-bold text-gray-500">Deduct</label>
                                                      <input type="number" className="w-full p-1 border rounded text-xs" value={editDeduction} onChange={e => setEditDeduction(parseFloat(e.target.value))} />
                                                  </div>
                                              </div>
                                              <div className="border-t pt-2 mt-1">
                                                  <label className="text-[10px] font-bold text-blue-600 mb-1 block">Manual Days Override</label>
                                                  <div className="flex gap-2">
                                                      <div className="flex-1">
                                                          <label className="text-[9px] text-gray-500">Full</label>
                                                          <input type="number" className="w-full p-1 border border-blue-200 rounded text-xs" value={editOverridePresent ?? ''} onChange={e => setEditOverridePresent(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                      </div>
                                                      <div className="flex-1">
                                                          <label className="text-[9px] text-gray-500">Half</label>
                                                          <input type="number" className="w-full p-1 border border-blue-200 rounded text-xs" value={editOverrideHalf ?? ''} onChange={e => setEditOverrideHalf(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                      </div>
                                                      <div className="flex-1">
                                                          <label className="text-[9px] text-gray-500">Absent</label>
                                                          <input type="number" className="w-full p-1 border border-blue-200 rounded text-xs" value={editOverrideAbsent ?? ''} onChange={e => setEditOverrideAbsent(e.target.value ? Number(e.target.value) : null)} placeholder="Auto" />
                                                      </div>
                                                  </div>
                                              </div>
                                              <div className="flex justify-end gap-2 mt-2">
                                                  <button onClick={() => setEditingUser(null)} className="text-gray-500 text-xs font-bold px-2 py-1 hover:bg-gray-200 rounded">Cancel</button>
                                                  <button onClick={() => handleSaveAdjustment(p.user.email)} className="bg-green-600 text-white px-3 py-1 rounded text-xs font-bold shadow hover:bg-green-700">Save</button>
                                              </div>
                                          </div>`;

code = code.replace(oldUI, newUI);
fs.writeFileSync('src/components/PayrollReport.tsx', code);
console.log('PayrollReport modal UI fixed');
