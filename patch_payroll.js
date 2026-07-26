const fs = require('fs');
const file = 'src/components/PayrollReport.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Add companyHolidays state
if (!content.includes('companyHolidays')) {
    content = content.replace(
        'const [payslipTemplate, setPayslipTemplate] = useState<any>',
        'const [companyHolidays, setCompanyHolidays] = useState<string[]>([]);\n    const [payslipTemplate, setPayslipTemplate] = useState<any>'
    );
}

// 2. Fetch companyHolidays in fetchPayrollData
if (!content.includes('/api/settings/saas_full')) {
    content = content.replace(
                // Fetch Payslip Template Settings,
                // Fetch Company Holidays
        try {
            const res = await fetch('/api/settings/saas_full');
            const data = await res.json();
            if (data.success && data.settings && data.settings.company_holidays) {
                setCompanyHolidays(JSON.parse(data.settings.company_holidays || '[]'));
            }
        } catch (e) {
            console.error('Failed to fetch holidays:', e);
        }

        // Fetch Payslip Template Settings
    );
}

// 3. Update Payroll Math
const oldMathStart = 'const basePay = userSessions.reduce((acc, session) => acc + calculateDailyPay(session, user), 0);';
const newMath = // Calculate base pay including holidays/weekly offs for days with no sessions
            const dailyRate = (user.salary || 0) / 30;
            const [year, month] = selectedMonth.split('-');
            const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
            let basePay = 0;
            
            // Get user weekly offs array
            let userOffs = ['Sunday'];
            if (user.weekly_offs) {
                if (Array.isArray(user.weekly_offs)) userOffs = user.weekly_offs;
                else if (typeof user.weekly_offs === 'string') {
                    try { userOffs = JSON.parse(user.weekly_offs); } catch(e) {}
                }
            }

            for (let d = 1; d <= daysInMonth; d++) {
                const currentDate = new Date(parseInt(year), parseInt(month) - 1, d);
                const dateStr = currentDate.toISOString().split('T')[0];
                const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
                
                const hasSession = userSessions.find(s => s.date === dateStr);
                
                if (hasSession) {
                    basePay += calculateDailyPay(hasSession, user);
                } else {
                    // No session. Is it a holiday?
                    if (userOffs.includes(dayName) || companyHolidays.includes(dateStr)) {
                        basePay += dailyRate; // Paid holiday
                    }
                }
            };

if (content.includes(oldMathStart) && !content.includes('daysInMonth')) {
    content = content.replace(oldMathStart, newMath);
}

fs.writeFileSync(file, content);
console.log('Payroll patched successfully.');
