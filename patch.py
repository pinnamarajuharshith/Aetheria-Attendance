import re

with open('src/components/DocumentDesigner.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add batchMode state
content = content.replace(
    "const [selectedCandidateId, setSelectedCandidateId] = useState<string>('cand_1');",
    "const [selectedCandidateId, setSelectedCandidateId] = useState<string>('cand_1');\n    const [batchMode, setBatchMode] = useState(false);"
)

# 2. Add Batch Mode toggle in the UI
mode_toggle_html = """
                        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl">
                            <button
                                onClick={() => setRecipientMode('employee')}
                                className={`py-2 text-xs font-black rounded-lg transition-all ${
                                    recipientMode === 'employee' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Active Employees
                            </button>
                            <button
                                onClick={() => setRecipientMode('candidate')}
                                className={`py-2 text-xs font-black rounded-lg transition-all ${
                                    recipientMode === 'candidate' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Outside Candidates
                            </button>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                            <span className="text-sm font-bold text-slate-700">Batch Generate All</span>
                            <input type="checkbox" checked={batchMode} onChange={e => setBatchMode(e.target.checked)} className="w-5 h-5 rounded text-blue-600 focus:ring-blue-600 cursor-pointer" />
                        </div>
"""
content = re.sub(r'<div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl">.*?Outside Candidates\s*</button>\s*</div>', mode_toggle_html, content, flags=re.DOTALL)

# 3. Refactor recipient fetch to support array
render_recipients_logic = """
    const getRecipientsList = () => {
        if (batchMode) {
            if (recipientMode === 'employee') {
                return employees.map(emp => ({
                    name: emp?.name || 'John Doe',
                    email: emp?.email || 'john.doe@company.com',
                    designation: emp?.designation || 'Software Engineer',
                    department: emp?.department || 'Engineering',
                    branch: emp?.branch || emp?.office || companyBranch || 'HQ Office',
                    uid: emp?.employee_id_no || 'UID-1001',
                    joining_date: emp?.joining_date || '2025-01-15',
                    ctc: emp?.ctc || 1200000,
                    avatar: emp?.avatar_url || emp?.avatar || '',
                    blood_group: emp?.blood_group || 'O+',
                    phone: emp?.phone_number || emp?.phone || 'N/A'
                }));
            } else {
                return candidates.map(cand => ({
                    name: cand?.name || 'Candidate Name',
                    email: cand?.email || 'candidate@gmail.com',
                    designation: cand?.designation || 'Specialist',
                    department: cand?.department || 'Operations',
                    branch: cand?.branch || companyBranch || 'HQ Office',
                    uid: 'TEMP-CAND',
                    joining_date: cand?.joining_date || '2026-08-01',
                    ctc: cand?.ctc || 1500000,
                    avatar: '',
                    blood_group: 'N/A',
                    phone: cand?.phone || '+91 99999 88888'
                }));
            }
        } else {
            return [getActiveRecipient()];
        }
    };

    const recipientsList = getRecipientsList();
    const recipient = recipientsList[0] || getActiveRecipient();

    const renderReplacedTextForUser = (text: string, user: any) => {
        const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
        return text
            .replace(/\\[Employee Name\\]/g, user.name)
            .replace(/\\[Designation\\]/g, user.designation)
            .replace(/\\[Department\\]/g, user.department)
            .replace(/\\[Branch\\]/g, user.branch)
            .replace(/\\[Company Name\\]/g, companyName)
            .replace(/\\[Date\\]/g, today)
            .replace(/\\[Joining Date\\]/g, user.joining_date)
            .replace(/\\[CTC Amount\\]/g, user.ctc.toLocaleString())
            .replace(/\\[UID\\]/g, user.uid);
    };
"""
content = content.replace('const recipient = getActiveRecipient();', render_recipients_logic)
content = content.replace('renderReplacedText(currentText)', 'renderReplacedTextForUser(currentText, targetUser)')

# 4. We need to wrap the `.print-canvas-area` body in a map over `recipientsList`.
canvas_start = r'<div className="print-canvas-area bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200/80 min-h-\[650px\] flex flex-col justify-between relative print:shadow-none print:border-none print:p-0">'
canvas_replacement = """
                    <div className="space-y-8">
                        {recipientsList.map((targetUser, idx) => (
                            <div key={idx} className="print-canvas-area bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200/80 min-h-[650px] flex flex-col justify-between relative print:shadow-none print:border-none print:p-0 print:break-after-page mb-8">
"""
content = content.replace(canvas_start, canvas_replacement)

# Close the map at the end of the print-canvas-area div.
# We look for:
#                             </div>
#                         ) : (
#                             /* MODE B: ID CARD / BADGE GENERATOR (With QR Code & Options) */
# And we close the div appropriately for the end of the file.
content = content.replace('                            </div>\n                        ) : (\n                            /* MODE B:', '                            </div>\n                        ))} </div>\n                        ) : (\n                            /* MODE B:')
content = content.replace('                                </div>\n                            </div>\n                        )}\n                    </div>\n                </div>\n            </div>', '                                </div>\n                            </div>\n                        ))}\n                    </div>\n                </div>\n            </div>\n            </div>')

# Wait, `recipient` is used inside the mapped block in multiple places (e.g. `recipient.name`, `recipient.email`, `recipient.uid`). We need to change `recipient.` to `targetUser.` inside the mapping block.
# Actually, since we want `targetUser` in both Mode A and Mode B, let's just do a string replacement for the block.
start_idx = content.find('<div className="space-y-8">')
if start_idx != -1:
    end_idx = content.find('                    </div>\n                </div>\n            </div>\n            </div>', start_idx)
    block = content[start_idx:end_idx]
    block = block.replace('recipient.name', 'targetUser.name')
    block = block.replace('recipient.email', 'targetUser.email')
    block = block.replace('recipient.designation', 'targetUser.designation')
    block = block.replace('recipient.department', 'targetUser.department')
    block = block.replace('recipient.uid', 'targetUser.uid')
    block = block.replace('recipient.blood_group', 'targetUser.blood_group')
    block = block.replace('recipient.phone', 'targetUser.phone')
    block = block.replace('recipient.avatar', 'targetUser.avatar')
    
    content = content[:start_idx] + block + content[end_idx:]

with open('src/components/DocumentDesigner.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
