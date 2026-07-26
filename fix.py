import re

with open('src/components/DocumentDesigner.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix 1: Insert the map wrapper
content = content.replace(
    '<div className="print-canvas-area bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200/80 min-h-[650px] flex flex-col justify-between relative print:shadow-none print:border-none print:p-0">',
    '<div className="space-y-8">\n                        {recipientsList.map((targetUser, idx) => (\n                            <div key={idx} className="print-canvas-area bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200/80 min-h-[650px] flex flex-col justify-between relative print:shadow-none print:border-none print:p-0 print:break-after-page mb-8">'
)

# Fix 2: Replace recipient.* with targetUser.* inside the block
start_idx = content.find('<div className="space-y-8">')
if start_idx != -1:
    end_idx = content.find('                    </div>\n\n                </div>\n\n            </div>', start_idx)
    if end_idx != -1:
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
