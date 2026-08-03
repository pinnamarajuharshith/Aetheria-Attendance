import { supabase } from '../supabaseClient';
import React, { useState, useEffect } from 'react';
import { AttendanceSession, UserProfile } from '../types';
import { SearchIcon, ClipboardIcon, EditIcon } from './Icons';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface PayrollReportProps {
    sessions: AttendanceSession[];
    users: UserProfile[];
    teams: string[];
    currentUser: UserProfile; // Added currentUser
}

interface PayrollAdjustment {
    user_id: string;
    month: string;
    bonus: number;
    deduction: number;
    status?: string;
}

const PayrollReport: React.FC<PayrollReportProps> = ({ sessions, users, teams, currentUser }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTeam, setSelectedTeam] = useState('All');
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
    const [adjustments, setAdjustments] = useState<PayrollAdjustment[]>([]);
    const [claims, setClaims] = useState<any[]>([]);
    const [editingUser, setEditingUser] = useState<string | null>(null);
    const [editBonus, setEditBonus] = useState(0);
    const [editDeduction, setEditDeduction] = useState(0);
    const [editOverridePresent, setEditOverridePresent] = useState<number | null>(null);
    const [editOverrideHalf, setEditOverrideHalf] = useState<number | null>(null);
    const [editOverrideAbsent, setEditOverrideAbsent] = useState<number | null>(null);
    const [companyHolidays, setCompanyHolidays] = useState<string[]>([]);
    const [payslipTemplate, setPayslipTemplate] = useState<any>({ primary_color: '#004F8F', header_text: 'SAGGITAL INFRA', footer_text: 'This is a computer generated document.' });

    // Safe fallback if currentUser is missing
    const effectiveUser = currentUser || { role: 'Employee', name: 'Guest', email: '' };
    const isAdmin = ['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(effectiveUser.role);
    const canManagePayroll = isAdmin || effectiveUser.role === 'Accountant';

    console.log('PayrollReport Debug:', {
        currentUser,
        effectiveUser,
        isAdmin,
        role: effectiveUser.role,
        usersCount: users.length
    });

    useEffect(() => {
        fetchPayrollData();
    }, [selectedMonth]);

    // ... (fetchPayrollData implementation omitted for brevity if unchanged, but I must provide valid replacement if strictly targeting lines. I'll target specific blocks.)
    const fetchPayrollData = async () => {
        const currentMonth = selectedMonth;

        // Fetch Adjustments
        const adjRes = await fetch('/api/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                table: 'payroll_adjustments',
                action: 'select',
                filters: [{ column: 'month', operator: '=', value: currentMonth }]
            })
        });
        const adjData = await adjRes.json();
        if (adjRes.ok && adjData && adjData.data) {
            setAdjustments(adjData.data || []);
        } else {
            console.warn('API adj failed, using local mock');
            const localAdj = JSON.parse(localStorage.getItem(`mock_adj_${currentMonth}`) || '[]');
            setAdjustments(localAdj);
        }

        // Fetch Uncleared Claims (Approved but not paid externally)
        const claimsRes = await fetch('/api/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                table: 'claims',
                action: 'select',
                filters: [
                    { column: 'status', operator: '=', value: 'Approved' },
                    { column: 'is_cleared', operator: '=', value: false }
                ]
            })
        });
        const claimsData = await claimsRes.json();
        if (claimsRes.ok && claimsData && claimsData.data) setClaims(claimsData.data || []);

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
        try {
            const res = await fetch('/api/settings/payslip');
            const data = await res.json();
            if (data && data.primary_color) {
                setPayslipTemplate(data);
            }
        } catch (e) {
            console.error('Failed to load payslip template', e);
        }
    };

    // ... (rest of methods)

    const handleSaveAdjustment = async (userId: string) => {
        if (!canManagePayroll) return; // Security check
        
        try {
            const currentMonth = new Date().toISOString().slice(0, 7);
            const res = await fetch('/api/payroll/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                      user_id: userId,
                      month: currentMonth,
                      bonus: editBonus,
                      deduction: editDeduction,
                      submitter_role: effectiveUser.role,
                      override_present: editOverridePresent,
                      override_half: editOverrideHalf,
                      override_absent: editOverrideAbsent
                  })
            });
            
            const data = await res.json();
            if (data.success) {
                setEditingUser(null);
                fetchPayrollData();
                alert(data.message);
            } else {
                throw new Error(data.error);
            }
        } catch (err) {
            console.warn('Payroll adjustment API error, falling back to local storage:', err);
            const currentMonth = new Date().toISOString().slice(0, 7);
            const localAdj = JSON.parse(localStorage.getItem(`mock_adj_${currentMonth}`) || '[]');
            const existing = localAdj.find((a: any) => a.user_id === userId);
            if (existing) {
                existing.bonus = editBonus;
                existing.override_present = editOverridePresent;
                existing.override_half = editOverrideHalf;
                existing.override_absent = editOverrideAbsent;
                existing.deduction = editDeduction;
            } else {
                localAdj.push({ user_id: userId, month: currentMonth, bonus: editBonus, deduction: editDeduction, override_present: editOverridePresent, override_half: editOverrideHalf, override_absent: editOverrideAbsent });
            }
            localStorage.setItem(`mock_adj_${currentMonth}`, JSON.stringify(localAdj));
            setEditingUser(null);
            fetchPayrollData();
            alert('Mock adjustment saved locally.');
        }
    };

    const filterDate = (dateStr: string) => {
        if (!dateStr) return false;
        if (dateStr.startsWith(selectedMonth)) return true;
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return false;
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            return `${year}-${month}` === selectedMonth;
        } catch(e) {
            return false;
        }
    };

    const filteredSessions = sessions.filter(session => {
        // If not admin/accountant, strictly filter for current user
        if (!canManagePayroll && session.user_id !== effectiveUser.email) return false;

        const user = users.find(u => u.email === session.user_id);
        if (!user) return false;
        const matchesSearch = (user.name || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchesTeam = selectedTeam === 'All' || user.team === selectedTeam;
        const matchesDate = filterDate(session.date);
        return matchesSearch && matchesTeam && matchesDate;
    });

    const getDayName = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { weekday: 'long' });
    };

    const calculateDailyPay = (session: AttendanceSession, user: UserProfile) => {
        if (!user.salary) return 0;
        const dailyRate = user.salary / 30;
        
        // If absent, check if it's a weekly off
        if (session.status === 'Absent') {
            let userOffs: string[] = ['Sunday'];
            if (user.weekly_offs) {
                if (Array.isArray(user.weekly_offs)) {
                    userOffs = user.weekly_offs;
                } else if (typeof user.weekly_offs === 'string') {
                    try {
                        const parsed = JSON.parse(user.weekly_offs);
                        if (Array.isArray(parsed)) {
                            userOffs = parsed;
                        }
                    } catch (e) {
                        userOffs = ['Sunday'];
                    }
                }
            }
            if (userOffs.includes(getDayName(session.date))) {
                return dailyRate; // Paid weekly off
            }
            return 0; // Unpaid absence
        }

        if (session.status === 'Half Day') return dailyRate / 2;
        
        // Note: is_half_day=1 from the 6-hour check is NOT automatically deducted here. 
        // Admin must decide whether to deduct via Bonus/Deduction panel.
        return dailyRate;
    };

    const employeePayroll = users
        .filter(u => canManagePayroll ? true : u.email === effectiveUser.email) // Filter users based on role
        .map(user => {
            // ... (mapping logic remains same)
            const userSessions = filteredSessions.filter(s => s.user_id === user.email);
            
            // Calculate base pay including holidays/weekly offs for days with no sessions
            const effectiveSalary = user.salary || 0; // Mock salary if undefined
            const dailyRate = effectiveSalary / 30;
            const [year, month] = selectedMonth.split('-');
            const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
            let basePay = 0;
            
            let userOffs = ['Sunday'];
            if (user.weekly_offs) {
                if (Array.isArray(user.weekly_offs)) userOffs = user.weekly_offs;
                else if (typeof user.weekly_offs === 'string') {
                    try { userOffs = JSON.parse(user.weekly_offs); } catch(e) {}
                }
            }

            let holidaysCount = 0;

            for (let d = 1; d <= daysInMonth; d++) {
                const currentDate = new Date(parseInt(year), parseInt(month) - 1, d);
                // Format correctly to match YYYY-MM-DD local
                const dStr = String(d).padStart(2, '0');
                const mStr = String(month).padStart(2, '0');
                const dateStr = `${year}-${mStr}-${dStr}`;
                const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
                
                const hasSession = userSessions.find(s => s.date === dateStr);
                
                if (hasSession) {
                    basePay += calculateDailyPay(hasSession, user);
                } else {
                    if (userOffs.includes(dayName) || companyHolidays.includes(dateStr)) {
                        basePay += dailyRate;
                        holidaysCount += 1;
                    }
                }
            }

            const adj = adjustments.find(a => a.user_id === user.email) || { bonus: 0, deduction: 0, status: 'Approved' };
            const userClaims = claims.filter(c => c.user_id === user.email || c.employee_name === user.name).reduce((acc, c) => acc + Number(c.approved_amount || 0), 0);

            const grossPay = basePay + adj.bonus + userClaims;
            const taxRate = user.tax_percentage || 0;
            const taxAmount = (grossPay * taxRate) / 100;
            const totalDeductions = taxAmount + adj.deduction;
            const netPay = grossPay - totalDeductions;

            return {
                user,
                basePay,
                bonus: adj.bonus || 0,
                deduction: adj.deduction || 0,
                adjStatus: adj.status || 'Approved',
                claims: userClaims || 0,
                grossPay,
                taxRate,
                taxAmount,
                netPay,
                presentDays: adjustments.find(a => a.user_id === user.email)?.override_present ?? userSessions.filter(s => s.status === 'Present').length,
                halfDays: adjustments.find(a => a.user_id === user.email)?.override_half ?? userSessions.filter(s => s.status === 'Half Day').length,
                holidays: holidaysCount,
                absentDays: adjustments.find(a => a.user_id === user.email)?.override_absent ?? userSessions.filter(s => s.status === 'Absent').length,
                flaggedHalfDays: userSessions.filter(s => s.is_half_day === 1 || s.is_half_day === true).length
            };
        }).filter(item => {
            const matchesSearch = (item.user.name || '').toLowerCase().includes(searchTerm.toLowerCase());
            const matchesTeam = selectedTeam === 'All' || item.user.team === selectedTeam;
            return matchesSearch && matchesTeam;
        });

    // Generate PDF Summary
    const downloadSummaryPDF = () => {
        const doc = new jsPDF();
        doc.text(`Payroll Summary - ${selectedMonth}`, 14, 15);

        const tableData = users.map(user => {
            const userBonus = adjustments.find(a => a.user_id === user.email)?.bonus || 0;
            const userDeduction = adjustments.find(a => a.user_id === user.email)?.deduction || 0;
            const dailyRate = Math.round((user.salary || 0) / 30);
            const userSessions = sessions.filter(s => s.user_id === user.email && filterDate(s.date));
            const presentDays = adjustments.find(a => a.user_id === user.email)?.override_present ?? userSessions.filter(s => s.status === 'Present').length;
            const halfDays = adjustments.find(a => a.user_id === user.email)?.override_half ?? userSessions.filter(s => s.status === 'Half Day').length;
            const holidays = payrollData.find(p => p.user.email === user.email)?.holidays || 0;
              const totalPayableDays = presentDays + (halfDays * 0.5) + holidays;
            const calculatedSalary = Math.round(dailyRate * totalPayableDays);
            const finalSalary = calculatedSalary + userBonus - userDeduction;

            return [
                user.name,
                user.role,
                presentDays,
                halfDays,
                `₹${user.salary?.toLocaleString() || 0}`,
                `₹${userBonus}`,
                `₹${userDeduction}`,
                `₹${finalSalary.toLocaleString()}`,

            ];
        });

        autoTable(doc, {
            head: [['Name', 'Role', 'Present', 'Half Days', 'Base Salary', 'Bonus', 'Deduction', 'Net Salary']],
            body: tableData,
            startY: 20,
        });

        doc.save(`Payroll_Summary_${selectedMonth}.pdf`);
    };

    // Helper to convert hex color to RGB array for jsPDF
    const hexToRgb = (hex: string) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '#004F8F');
        return result ? [
            parseInt(result[1], 16),
            parseInt(result[2], 16),
            parseInt(result[3], 16)
        ] : [0, 79, 143];
    };

    // Generate Payslip
    const generatePayslip = async (details: any) => {
        const doc = new jsPDF();
        
        const primaryColorRgb = hexToRgb(payslipTemplate?.primary_color) as [number, number, number];
        const headerText = payslipTemplate?.header_text || 'SAGGITAL INFRA';
        const footerText = payslipTemplate?.footer_text || 'This is a computer generated document.';

        // Header
        doc.setFillColor(...primaryColorRgb);
        doc.rect(0, 0, 210, 40, 'F');
        doc.setTextColor(255, 255, 255);
        
        if (payslipTemplate?.logo_url) {
            try {
                const img = new Image();
                img.crossOrigin = "Anonymous";
                img.src = payslipTemplate.logo_url;
                await new Promise((resolve) => {
                    img.onload = resolve;
                    img.onerror = resolve; 
                });
                if (img.complete && img.naturalWidth > 0) {
                    const ext = payslipTemplate.logo_url.toLowerCase().endsWith('jpg') || payslipTemplate.logo_url.toLowerCase().endsWith('jpeg') ? 'JPEG' : 'PNG';
                    doc.addImage(img, ext, 14, 5, 30, 30);
                }
            } catch (e) {
                console.error("Failed to load logo", e);
            }
        }

        doc.setFontSize(22);
        doc.text(headerText.toUpperCase(), 105, 15, { align: 'center' });
        doc.setFontSize(14);
        doc.text('Payslip for ' + selectedMonth, 105, 25, { align: 'center' });

        doc.setTextColor(0, 0, 0);

        // Employee Details
        doc.setFontSize(12);
        doc.text(`Name: ${details.user.name}`, 14, 50);
        doc.text(`Role: ${details.user.role}`, 14, 58);
        doc.text(`Email: ${details.user.email}`, 14, 66);

        doc.text(`Full Days: ${details.presentDays}`, 140, 50);
        doc.text(`Half Days: ${details.halfDays}`, 140, 58);

        // Financials table
        const tableData = [
            ['Base Salary', `Rs. ${details.basePay.toFixed(2)}`],
            ['Bonus / Incentive', `Rs. ${details.bonus}`],
            ['Travel Claims', `Rs. ${details.claims}`],
            ['Gross Salary', `Rs. ${details.grossPay.toFixed(2)}`],
            ['Deductions', `Rs. ${details.deduction}`],
            ['Tax', `Rs. ${details.taxAmount.toFixed(2)}`],
            ['NET PAY', `Rs. ${details.netPay.toFixed(2)}`]
        ];

        autoTable(doc, {
            startY: 80,
            head: [['Description', 'Amount']],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: primaryColorRgb },
            foot: [['NET PAYABLE', `Rs. ${details.netPay.toFixed(2)}`]],
            footStyles: { fillColor: [0, 150, 0] }
        });

        // Footer Text
        doc.setFontSize(10);
        doc.setTextColor(150, 150, 150);
        doc.text(footerText, 105, 280, { align: 'center' });

        doc.save(`Payslip_${details.user.name}_${selectedMonth}.pdf`);
    };

    return (
        <div className="p-6 h-full flex flex-col bg-gray-50">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-green-700">
                        {canManagePayroll ? 'Payroll Management' : 'My Payroll'}
                        <span className="text-xs text-red-500 ml-2">
                            (Debug: {effectiveUser?.role || 'NoRole'} | Users: {users.length} | canManage: {String(canManagePayroll)})
                        </span>
                    </h1>
                    <p className="text-gray-500 text-sm">{canManagePayroll ? 'Manage Salaries, Bonuses & Claims' : 'View your monthly salary breakdown'}</p>
                </div>
                <div className="flex gap-2 items-center flex-wrap">
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="p-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-green-600 bg-white"
                    />

                    {canManagePayroll && (
                        <>
                            <button
                                onClick={downloadSummaryPDF}
                                className="bg-[#004F8F] text-white px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-blue-800 transition-colors flex items-center gap-2"
                            >
                                <ClipboardIcon /> Report
                            </button>
                            <select
                                value={selectedTeam}
                                onChange={(e) => setSelectedTeam(e.target.value)}
                                className="p-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-green-600"
                            >
                                <option value="All">All Teams</option>
                                {teams.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-green-50 border-b border-green-100">
                        <tr>
                            <th className="p-4 font-semibold text-green-800 text-sm">Employee</th>
                            <th className="p-4 font-semibold text-green-800 text-sm">Full Days</th>
                            <th className="p-4 font-semibold text-green-800 text-sm">Half Days</th>
                            <th className="p-4 font-semibold text-green-800 text-sm">Holidays</th>
                            <th className="p-4 font-semibold text-green-800 text-sm">Base Pay</th>
                            <th className="p-4 font-semibold text-green-800 text-sm">Claims</th>
                            <th className="p-4 font-semibold text-green-800 text-sm">Bonus / Deduction</th>
                            <th className="p-4 font-semibold text-green-800 text-sm">Net Pay</th>
                            <th className="p-4 font-semibold text-green-800 text-sm">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {employeePayroll.map((p) => (
                            <tr key={p.user.email} className="hover:bg-green-50/30 transition-colors">
                                <td className="p-4">
                                    <div className="font-medium text-gray-900">{p.user.name}</div>
                                    <div className="text-xs text-gray-500">{p.user.role}</div>
                                    {p.flaggedHalfDays > 0 && canManagePayroll && (
                                        <div className="mt-1 inline-flex items-center gap-1 bg-red-100 text-red-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                                            ⚠️ {p.flaggedHalfDays} Short-Hour {p.flaggedHalfDays === 1 ? 'Day' : 'Days'}! Review Pay.
                                        </div>
                                    )}
                                </td>
                                <td className="p-4 text-sm text-gray-600 font-bold">{p.presentDays}</td>
                                <td className="p-4 text-sm text-gray-600 font-bold">{p.halfDays}</td>
                                <td className="p-4 text-sm text-gray-600 font-bold">{p.holidays}</td>
                                <td className="p-4 text-sm text-gray-600">₹{p.basePay.toFixed(2)}</td>
                                <td className="p-4 text-sm text-gray-600">₹{p.claims.toFixed(2)}</td>
                                <td className="p-4 text-sm">
                                      {editingUser === p.user.email && canManagePayroll ? (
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
                                          </div>
                                    ) : (
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-green-600">+₹{p.bonus}</span>
                                                <span className="text-red-500">-₹{p.deduction}</span>
                                                {canManagePayroll && (
                                                    <button
                                                        onClick={() => {
                                                            setEditingUser(p.user.email);
                                                            setEditBonus(p.bonus);
                                                            setEditDeduction(p.deduction);
                                                        }}
                                                        className="text-gray-400 hover:text-blue-600"
                                                    >
                                                        <EditIcon />
                                                    </button>
                                                )}
                                            </div>
                                            {p.adjStatus === 'Pending Admin Approval' && (
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[10px] bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full font-bold">
                                                        Pending Approval
                                                    </span>
                                                    {isAdmin && (
                                                        <button 
                                                            onClick={async () => {
                                                                // Approve by just saving with Admin role
                                                                setEditBonus(p.bonus);
                                                                setEditDeduction(p.deduction);
                                                                await handleSaveAdjustment(p.user.email);
                                                            }} 
                                                            className="text-[10px] bg-green-600 text-white px-2 py-0.5 rounded hover:bg-green-700"
                                                        >
                                                            Approve
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </td>
                                <td className="p-4 font-bold text-green-700 text-lg">
                                    ₹{p.netPay.toFixed(2)}
                                </td>
                                <td className="p-4">
                                    <button
                                        onClick={() => generatePayslip(p)}
                                        className="text-blue-600 hover:text-blue-800 text-xs font-bold flex items-center gap-1"
                                    >
                                        <ClipboardIcon /> Payslip
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PayrollReport;
