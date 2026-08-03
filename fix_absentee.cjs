const fs = require('fs');
let code = fs.readFileSync('src/components/AttendanceExceptionsReview.tsx', 'utf8');

const search = `{actionModal.type === 'flag' && (
                                <label className={\`block p-3 rounded-lg border cursor-pointer transition-colors \${selectedAction === 'Approve as Full Day' ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'hover:bg-gray-50'}\`}>
                                    <div className="flex items-center gap-3">
                                        <input type="radio" name="action" value="Approve as Full Day" checked={selectedAction === 'Approve as Full Day'} onChange={(e) => setSelectedAction(e.target.value)} className="w-4 h-4 text-blue-600" />
                                        <span className="font-medium">Approve as Full Day</span>
                                    </div>
                                </label>
                            )}`;
                            
const replace = `<label className={\`block p-3 rounded-lg border cursor-pointer transition-colors \${selectedAction === 'Approve as Full Day' ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'hover:bg-gray-50'}\`}>
                                    <div className="flex items-center gap-3">
                                        <input type="radio" name="action" value="Approve as Full Day" checked={selectedAction === 'Approve as Full Day'} onChange={(e) => setSelectedAction(e.target.value)} className="w-4 h-4 text-blue-600" />
                                        <span className="font-medium">Approve as Full Day</span>
                                    </div>
                                </label>`;

if (code.includes(search)) {
    code = code.replace(search, replace);
    fs.writeFileSync('src/components/AttendanceExceptionsReview.tsx', code);
    console.log('Fixed absentee full day option');
} else {
    // try fallback search
    const fallbackSearch = "{actionModal.type === 'flag' && (";
    const indexOfFlag = code.indexOf(fallbackSearch);
    if (indexOfFlag !== -1) {
        // remove the wrapper manually
        let newCode = code.slice(0, indexOfFlag);
        let remainder = code.slice(indexOfFlag + fallbackSearch.length);
        const closingTag = ")}";
        const closeIndex = remainder.indexOf(closingTag);
        newCode += remainder.slice(0, closeIndex) + remainder.slice(closeIndex + closingTag.length);
        fs.writeFileSync('src/components/AttendanceExceptionsReview.tsx', newCode);
        console.log('Fixed via fallback');
    } else {
        console.log('Could not find search string in AttendanceExceptionsReview.tsx');
    }
}
