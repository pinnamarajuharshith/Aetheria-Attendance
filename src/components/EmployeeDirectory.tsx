import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { 
    Search, User, Phone, Mail, MapPin, Building2, Briefcase, Calendar, 
    CreditCard, FileText, ShieldCheck, Award, Clock, Edit3, Plus, X, 
    CheckCircle2, AlertCircle, Printer, Download, Upload, DollarSign
} from 'lucide-react';

interface EmployeeProfile {
    id: string;
    email: string;
    name?: string;
    first_name: string;
    last_name: string;
    role: string;
    department: string;
    designation: string;
    avatar_url?: string;
    avatar?: string;
    office?: string;
    branch?: string;
    team?: string;
    phone_number?: string;
    phone?: string;
    employee_id_no?: string;
    attendance_mode?: string;
    is_remote?: number;
    office_location?: string;
    attendance_location?: string;
    shift_id?: string;
    manager?: string;
    gender?: string;
    dob?: string;
    blood_group?: string;
    marital_status?: string;
    emergency_contact_name?: string;
    emergency_contact_phone?: string;
    contact_address?: string;
    permanent_address?: string;
    joining_date?: string;
    probation_end_date?: string;
    pf_no?: string;
    esi_no?: string;
    uan_no?: string;
    basic_salary?: number;
    hra?: number;
    special_allowance?: number;
    ctc?: number;
    bank_account_no?: string;
    ifsc_code?: string;
    bank_name?: string;
    bank_branch_name?: string;
    payment_mode?: string;
    pan_card_no?: string;
    aadhaar_no?: string;
    tax_regime?: string;
    pf_exemption?: number;
    tds_rate?: number;
    professional_tax?: number;
    leave_policy?: string;
    weekly_offs?: string;
    overtime_applicable?: number;
    education_qualification?: string;
    certifications?: string;
    work_experience?: string;
    id_document_url?: string;
    created_at?: string;
}

interface WorkLocation {
    id: string;
    name: string;
    address?: string;
}

interface Shift {
    id: string;
    name: string;
    start_time?: string;
    end_time?: string;
}

interface EmployeeDirectoryProps {
    currentUser: any;
    roles?: any[];
}

const EmployeeDirectory: React.FC<EmployeeDirectoryProps> = ({ currentUser, roles = [] }) => {
    const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
    const [filteredEmployees, setFilteredEmployees] = useState<EmployeeProfile[]>([]);
    const [workLocations, setWorkLocations] = useState<WorkLocation[]>([]);
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('All');
    const [branchFilter, setBranchFilter] = useState('All');
    const [attendanceModeFilter, setAttendanceModeFilter] = useState('All');
    const [loading, setLoading] = useState(true);

    // Modal & 360 Profile Editor state
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeProfile | null>(null);
    const [activeTab, setActiveTab] = useState<'personal' | 'statutory' | 'salary' | 'tax' | 'policy' | 'additional' | 'audit'>('personal');
    const [editForm, setEditForm] = useState<EmployeeProfile | null>(null);
    const [saving, setSaving] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newEmpForm, setNewEmpForm] = useState({
        first_name: '', last_name: '', email: '', phone_number: '', department: 'Engineering', designation: 'Software Engineer', branch: 'HQ Office', role: 'Employee', shift_id: '', basic_salary: 50000
    });

    const isAdmin = ['Super Admin', 'Master Admin', 'Company Admin', 'Admin', 'CEO', 'HR Admin'].includes(currentUser?.role || '');

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        filterEmployeesList();
    }, [searchQuery, departmentFilter, branchFilter, attendanceModeFilter, employees]);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            // Fetch profiles
            const { data: profData, error: profErr } = await supabase.from('profiles').select('*');
            if (profErr) throw profErr;
            
            // Fetch shifts
            const { data: shiftData } = await supabase.from('shifts').select('id, name, start_time, end_time');
            if (shiftData) setShifts(shiftData);

            // Fetch users to fallback phone and salary if needed
            const { data: usersData } = await supabase.from('users').select('*');

            // Fetch work locations
            const { data: locData } = await supabase.from('work_locations').select('*');
            if (locData) setWorkLocations(locData);

            if (profData) {
                const formatted = profData.map((p: any) => {
                    const u = (usersData || []).find((u: any) => u.email === p.email || u.id === p.id) || {};
                    const resolvedPhone = p.phone_number || p.phone || p.mobile || u.phone || u.phone_number || '';
                    const resolvedSalary = Number(p.basic_salary) || Number(p.salary) || Number(u.salary) || (Number(u.hourly_rate) ? Number(u.hourly_rate) * 160 : 0) || 0;
                    const resolvedCtc = Number(p.ctc) || (resolvedSalary ? resolvedSalary * 12 : 0);
                    const resolvedShiftId = p.shift_id || p.shift || u.shift_id || '';
                    const shiftObj = (shiftData || []).find((s: any) => s.id === resolvedShiftId || s.name === resolvedShiftId);
                    const resolvedShiftName = shiftObj ? `${shiftObj.name} (${shiftObj.start_time} - ${shiftObj.end_time})` : (resolvedShiftId || 'General Shift (09:00 - 18:00)');
                    
                    return {
                        ...p,
                        phone_number: resolvedPhone,
                        phone: resolvedPhone,
                        basic_salary: resolvedSalary,
                        salary: resolvedSalary,
                        ctc: resolvedCtc,
                        shift_id: resolvedShiftId,
                        shift: resolvedShiftName,
                        first_name: p.first_name || (p.name ? p.name.split(' ')[0] : 'Unnamed'),
                        last_name: p.last_name || (p.name && p.name.split(' ').length > 1 ? p.name.split(' ').slice(1).join(' ') : ''),
                        designation: p.designation || p.role || u.designation || 'Employee',
                        department: p.department || p.team || u.department || 'General',
                        branch: p.branch || p.office || u.office || 'HQ Office',
                        employee_id_no: p.employee_id_no || `UID-${(p.id || '').slice(0, 6).toUpperCase()}`,
                        attendance_mode: p.is_remote === 1 ? 'Remote' : (p.attendance_mode || 'Office'),
                    };
                });
                setEmployees(formatted);
            }
        } catch (error: any) {
            console.error('Error fetching directory:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const filterEmployeesList = () => {
        let result = [...employees];
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(e => 
                `${e.first_name} ${e.last_name}`.toLowerCase().includes(q) ||
                (e.email && e.email.toLowerCase().includes(q)) ||
                (e.designation && e.designation.toLowerCase().includes(q)) ||
                (e.employee_id_no && e.employee_id_no.toLowerCase().includes(q))
            );
        }
        if (departmentFilter !== 'All') {
            result = result.filter(e => e.department === departmentFilter);
        }
        if (branchFilter !== 'All') {
            result = result.filter(e => e.branch === branchFilter || e.office === branchFilter);
        }
        if (attendanceModeFilter !== 'All') {
            result = result.filter(e => e.attendance_mode === attendanceModeFilter);
        }
        setFilteredEmployees(result);
    };

    const departments = ['All', ...Array.from(new Set(employees.map(e => e.department).filter(Boolean)))];
    const branches = ['All', ...Array.from(new Set(employees.map(e => e.branch || e.office).filter(Boolean)))];

    const handleOpenProfile = (emp: EmployeeProfile) => {
        setSelectedEmployee(emp);
        setEditForm({ ...emp });
        setActiveTab('personal');
    };

    const handleFormChange = (field: keyof EmployeeProfile, value: any) => {
        if (!editForm) return;
        setEditForm({ ...editForm, [field]: value });
    };

    const handleSaveProfile = async () => {
        if (!editForm || !editForm.id) return;
        setSaving(true);
        try {
            const updatePayload: any = {
                first_name: editForm.first_name,
                last_name: editForm.last_name,
                name: `${editForm.first_name} ${editForm.last_name}`.trim(),
                phone_number: editForm.phone_number || editForm.phone,
                phone: editForm.phone_number || editForm.phone,
                department: editForm.department,
                designation: editForm.designation,
                branch: editForm.branch,
                office: editForm.branch,
                role: editForm.role,
                employee_id_no: editForm.employee_id_no,
                is_remote: editForm.attendance_mode === 'Remote' ? 1 : 0,
                attendance_location: editForm.attendance_location || editForm.office_location,
                office_location: editForm.attendance_location || editForm.office_location,
                shift_id: editForm.shift_id,
                gender: editForm.gender,
                dob: editForm.dob,
                blood_group: editForm.blood_group,
                marital_status: editForm.marital_status,
                contact_address: editForm.contact_address,
                permanent_address: editForm.permanent_address,
                joining_date: editForm.joining_date,
                probation_end_date: editForm.probation_end_date,
                pf_no: editForm.pf_no,
                esi_no: editForm.esi_no,
                uan_no: editForm.uan_no,
                basic_salary: Number(editForm.basic_salary) || 0,
                hra: Number(editForm.hra) || 0,
                special_allowance: Number(editForm.special_allowance) || 0,
                ctc: Number(editForm.ctc) || 0,
                bank_account_no: editForm.bank_account_no,
                ifsc_code: editForm.ifsc_code,
                bank_name: editForm.bank_name,
                bank_branch_name: editForm.bank_branch_name,
                payment_mode: editForm.payment_mode,
                pan_card_no: editForm.pan_card_no,
                aadhaar_no: editForm.aadhaar_no,
                tax_regime: editForm.tax_regime,
                pf_exemption: editForm.pf_exemption ? 1 : 0,
                tds_rate: Number(editForm.tds_rate) || 0,
                professional_tax: editForm.professional_tax ? 1 : 0,
                leave_policy: editForm.leave_policy,
                weekly_offs: editForm.weekly_offs,
                overtime_applicable: editForm.overtime_applicable ? 1 : 0,
                education_qualification: editForm.education_qualification,
                certifications: editForm.certifications,
                work_experience: editForm.work_experience,
            };

            // Remove undefined fields to prevent DB errors
            Object.keys(updatePayload).forEach(key => {
                if (updatePayload[key] === undefined) delete updatePayload[key];
            });

            const { error } = await supabase.from('profiles').update(updatePayload).eq('id', editForm.id);
            if (error) throw error;

            // Also update users table if exists
            await supabase.from('users').update({
                name: updatePayload.name,
                role: updatePayload.role,
                department: updatePayload.department,
                designation: updatePayload.designation,
                office: updatePayload.branch,
                phone: updatePayload.phone,
                salary: updatePayload.basic_salary
            }).eq('email', editForm.email);

            // Update local state
            setEmployees(prev => prev.map(emp => emp.id === editForm.id ? { ...emp, ...updatePayload } : emp));
            setSelectedEmployee({ ...editForm, ...updatePayload });
            alert('🎉 360° Employee Profile updated successfully!');
        } catch (err: any) {
            console.error('Save error:', err);
            alert('Error updating profile: ' + (err.message || 'Unknown DB error'));
        } finally {
            setSaving(false);
        }
    };

    const handleCreateEmployee = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const newId = `emp_${Date.now()}`;
            const uid = `UID-${Math.floor(1000 + Math.random() * 9000)}`;
            const newEmpPayload = {
                id: newId,
                email: newEmpForm.email,
                name: `${newEmpForm.first_name} ${newEmpForm.last_name}`.trim(),
                first_name: newEmpForm.first_name,
                last_name: newEmpForm.last_name,
                phone_number: newEmpForm.phone_number,
                phone: newEmpForm.phone_number,
                shift_id: newEmpForm.shift_id,
                basic_salary: Number(newEmpForm.basic_salary) || 0,
                salary: Number(newEmpForm.basic_salary) || 0,
                ctc: (Number(newEmpForm.basic_salary) || 0) * 12,
                department: newEmpForm.department,
                designation: newEmpForm.designation,
                branch: newEmpForm.branch,
                office: newEmpForm.branch,
                role: newEmpForm.role,
                employee_id_no: uid,
                attendance_mode: 'Office',
                is_remote: 0,
                created_at: new Date().toISOString()
            };

            const { error } = await supabase.from('profiles').insert([newEmpPayload]);
            if (error) throw error;

            await supabase.from('users').insert([{
                id: newId,
                email: newEmpForm.email,
                name: newEmpPayload.name,
                role: newEmpForm.role,
                department: newEmpForm.department,
                designation: newEmpForm.designation,
                office: newEmpForm.branch,
                phone: newEmpForm.phone_number,
                salary: Number(newEmpForm.basic_salary) || 0,
                status: 'active',
                created_at: new Date().toISOString()
            }]).select().maybeSingle();

            setEmployees(prev => [newEmpPayload, ...prev]);
            setShowAddModal(false);
            setNewEmpForm({ first_name: '', last_name: '', email: '', phone_number: '', department: 'Engineering', designation: 'Software Engineer', branch: 'HQ Office', role: 'Employee', shift_id: '', basic_salary: 50000 });
            alert(`✅ Employee created successfully with UID: ${uid}`);
        } catch (err: any) {
            alert('Error creating employee: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    // Calculate Profile Completion Score (0-100%)
    const calculateCompletion = (emp: EmployeeProfile | null) => {
        if (!emp) return 0;
        const fields = [
            emp.first_name, emp.last_name, emp.email, emp.phone_number || emp.phone, emp.dob, emp.gender,
            emp.department, emp.designation, emp.branch || emp.office, emp.joining_date, emp.employee_id_no,
            emp.pan_card_no, emp.aadhaar_no, emp.bank_account_no, emp.ifsc_code, emp.basic_salary,
            emp.contact_address, emp.permanent_address, emp.education_qualification, emp.work_experience
        ];
        const filled = fields.filter(f => f !== undefined && f !== null && strVal(f) !== '').length;
        return Math.round((filled / fields.length) * 100);
    };

    const strVal = (v: any) => String(v).trim();

    return (
        <div className="p-6 max-w-7xl mx-auto min-h-screen bg-slate-50">
            {/* Top Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                        <span className="p-2.5 bg-blue-600 text-white rounded-xl shadow-md shadow-blue-500/20">
                            <User className="w-6 h-6" />
                        </span>
                        Enterprise 360° Employee Directory
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">Manage complete statutory, salary, tax, and policy profiles for all staff members.</p>
                </div>

                {isAdmin && (
                    <button 
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                        <Plus className="w-5 h-5" /> Add New Employee
                    </button>
                )}
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-8 flex flex-wrap gap-4 items-center justify-between">
                <div className="flex-1 min-w-[280px] relative">
                    <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by name, email, UID, designation..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none text-sm font-medium transition-all"
                    />
                </div>

                <div className="flex flex-wrap gap-3 items-center">
                    <select
                        value={departmentFilter}
                        onChange={e => setDepartmentFilter(e.target.value)}
                        className="px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none text-sm font-medium bg-slate-50 hover:bg-slate-100 cursor-pointer text-slate-700"
                    >
                        <option value="All">All Departments</option>
                        {departments.filter(d => d !== 'All').map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>

                    <select
                        value={branchFilter}
                        onChange={e => setBranchFilter(e.target.value)}
                        className="px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none text-sm font-medium bg-slate-50 hover:bg-slate-100 cursor-pointer text-slate-700"
                    >
                        <option value="All">All Branches</option>
                        {branches.filter(b => b !== 'All').map(br => (
                            <option key={br} value={br}>{br}</option>
                        ))}
                    </select>

                    <select
                        value={attendanceModeFilter}
                        onChange={e => setAttendanceModeFilter(e.target.value)}
                        className="px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none text-sm font-medium bg-slate-50 hover:bg-slate-100 cursor-pointer text-slate-700"
                    >
                        <option value="All">All Work Modes</option>
                        <option value="Office">Office Only</option>
                        <option value="Remote">Remote Only</option>
                        <option value="Hybrid">Hybrid</option>
                    </select>
                </div>
            </div>

            {/* Employee Cards Grid */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-slate-600 font-medium">Loading employee records & statutory data...</p>
                </div>
            ) : filteredEmployees.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
                    <User className="w-16 h-16 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-slate-700">No Employees Found</h3>
                    <p className="text-sm text-slate-500 mt-1">Try adjusting your search criteria or filters above.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredEmployees.map(emp => {
                        const compScore = calculateCompletion(emp);
                        return (
                            <div 
                                key={emp.id} 
                                onClick={() => handleOpenProfile(emp)}
                                className="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-slate-200/80 hover:border-blue-300 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer transform hover:-translate-y-1"
                            >
                                {/* Top Banner */}
                                <div className="h-28 bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-500 relative p-4 flex justify-between items-start">
                                    <span className="px-2.5 py-1 bg-white/20 backdrop-blur-md text-white text-xs font-black tracking-wider rounded-lg border border-white/30">
                                        {emp.employee_id_no}
                                    </span>
                                    <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                                        emp.attendance_mode === 'Remote' ? 'bg-purple-500 text-white' :
                                        emp.attendance_mode === 'Hybrid' ? 'bg-emerald-500 text-white' : 'bg-blue-500/80 text-white'
                                    }`}>
                                        {emp.attendance_mode || 'Office'}
                                    </span>
                                </div>

                                {/* Avatar & Info */}
                                <div className="px-6 pb-6 pt-0 flex-1 flex flex-col justify-between relative -mt-12">
                                    <div>
                                        <div className="flex items-end justify-between mb-3">
                                            {emp.avatar_url || emp.avatar ? (
                                                <img 
                                                    src={emp.avatar_url || emp.avatar} 
                                                    alt={emp.first_name} 
                                                    className="w-20 h-20 rounded-2xl border-4 border-white object-cover shadow-lg bg-white group-hover:scale-105 transition-transform"
                                                />
                                            ) : (
                                                <div className="w-20 h-20 rounded-2xl border-4 border-white bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-lg font-black text-2xl group-hover:scale-105 transition-transform">
                                                    {(emp.first_name?.[0] || '') + (emp.last_name?.[0] || '')}
                                                </div>
                                            )}
                                            <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                                                {emp.role || 'Employee'}
                                            </span>
                                        </div>

                                        <h3 className="text-lg font-black text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                                            {emp.first_name} {emp.last_name}
                                        </h3>
                                        <p className="text-xs font-bold text-blue-600 mt-0.5">{emp.designation}</p>

                                        <div className="mt-4 space-y-2 text-xs font-medium text-slate-600">
                                            <div className="flex items-center gap-2.5 truncate">
                                                <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                                                <span className="truncate">{emp.department}</span>
                                            </div>
                                            <div className="flex items-center gap-2.5 truncate">
                                                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                                                <span className="truncate">{emp.branch || emp.office || 'HQ Office'}</span>
                                            </div>
                                            <div className="flex items-center gap-2.5 truncate">
                                                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                                                <span className="truncate text-slate-500">{emp.email}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Footer & Progress Bar */}
                                    <div className="mt-6 pt-4 border-t border-slate-100">
                                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1.5">
                                            <span>Profile 360°</span>
                                            <span className={compScore === 100 ? 'text-emerald-600 font-extrabold' : 'text-blue-600'}>{compScore}%</span>
                                        </div>
                                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full transition-all duration-500 ${
                                                    compScore === 100 ? 'bg-emerald-500' : 
                                                    compScore > 75 ? 'bg-blue-600' : 
                                                    compScore > 50 ? 'bg-amber-500' : 'bg-rose-500'
                                                }`}
                                                style={{ width: `${compScore}%` }}
                                            ></div>
                                        </div>
                                        
                                        <button className="w-full mt-4 py-2 bg-slate-100 group-hover:bg-blue-600 text-slate-700 group-hover:text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5">
                                            <Edit3 className="w-3.5 h-3.5" />
                                            {isAdmin ? 'Manage 360° Profile' : 'View Full Profile'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* 360° Profile Editor Modal */}
            {selectedEmployee && editForm && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 overflow-y-auto animate-fadeIn">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
                        
                        {/* Modal Header Banner */}
                        <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 p-6 md:p-8 text-white relative shrink-0">
                            <button 
                                onClick={() => setSelectedEmployee(null)}
                                className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                                <div className="relative group shrink-0">
                                    {editForm.avatar_url || editForm.avatar ? (
                                        <img 
                                            src={editForm.avatar_url || editForm.avatar} 
                                            alt={editForm.first_name} 
                                            className="w-24 h-24 md:w-28 md:h-28 rounded-3xl border-4 border-white/20 object-cover shadow-2xl bg-white"
                                        />
                                    ) : (
                                        <div className="w-24 h-24 md:w-28 md:h-28 rounded-3xl border-4 border-white/20 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-2xl text-3xl font-black">
                                            {(editForm.first_name?.[0] || '') + (editForm.last_name?.[0] || '')}
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 text-center md:text-left">
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-2">
                                        <span className="px-3 py-1 bg-blue-500 text-white text-xs font-black rounded-lg uppercase tracking-wider">
                                            {editForm.employee_id_no}
                                        </span>
                                        <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold rounded-lg flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Active Employee
                                        </span>
                                        <span className="px-3 py-1 bg-white/10 text-slate-200 text-xs font-bold rounded-lg">
                                            Role: {editForm.role}
                                        </span>
                                    </div>

                                    <h2 className="text-2xl md:text-3xl font-black tracking-tight">{editForm.first_name} {editForm.last_name}</h2>
                                    <p className="text-blue-300 font-semibold text-sm md:text-base mt-0.5">{editForm.designation} • {editForm.department}</p>

                                    <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-medium text-slate-300">
                                        <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4 text-blue-400" /> {editForm.branch || editForm.office || 'HQ Office'}</span>
                                        <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-blue-400" /> {editForm.email}</span>
                                        <span className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-blue-400" /> {editForm.phone_number || editForm.phone || 'No Phone'}</span>
                                    </div>
                                </div>

                                {/* Completion Badge Box */}
                                <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 text-center shrink-0 min-w-[160px]">
                                    <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">360° Score</div>
                                    <div className="text-3xl font-black text-white">{calculateCompletion(editForm)}%</div>
                                    <div className="text-[10px] text-blue-200 mt-1 font-medium">Data Integrity</div>
                                </div>
                            </div>
                        </div>

                        {/* Navigation 7 Tabs */}
                        <div className="flex items-center gap-1 px-6 bg-slate-100 border-b border-slate-200 overflow-x-auto shrink-0 scrollbar-none">
                            {[
                                { id: 'personal', label: '👤 Personal Info', desc: 'Demographics & Contact' },
                                { id: 'statutory', label: '🏢 Employment & Statutory', desc: 'UID, Shift & Geofence' },
                                { id: 'salary', label: '💰 Salary & Bank', desc: 'CTC, HRA & Accounts' },
                                { id: 'tax', label: '⚖️ Tax Profile', desc: 'PAN, Aadhaar & Regime' },
                                { id: 'policy', label: '📋 Policy & Rules', desc: 'Leaves, Offs & Remote' },
                                { id: 'additional', label: '📎 Education & Docs', desc: 'Degrees & Proofs' },
                                { id: 'audit', label: '🕒 Audit Trail', desc: 'History & Logs' }
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`py-4 px-4 font-bold text-xs md:text-sm border-b-2 whitespace-nowrap transition-all flex flex-col items-start ${
                                        activeTab === tab.id 
                                            ? 'border-blue-600 text-blue-600 bg-white shadow-sm rounded-t-xl' 
                                            : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-t-xl'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span className="text-[10px] font-normal text-slate-400 mt-0.5">{tab.desc}</span>
                                </button>
                            ))}
                        </div>

                        {/* Tab Content Area */}
                        <div className="p-6 md:p-8 overflow-y-auto flex-1 bg-slate-50/50">
                            
                            {/* TAB 1: PERSONAL INFO */}
                            {activeTab === 'personal' && (
                                <div className="space-y-6 animate-fadeIn">
                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 flex items-center gap-2">
                                        <User className="w-5 h-5 text-blue-600" /> Demographics & Personal Identifiers
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">First Name</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.first_name || ''} 
                                                onChange={e => handleFormChange('first_name', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Last Name</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.last_name || ''} 
                                                onChange={e => handleFormChange('last_name', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Email Address (Login ID)</label>
                                            <input 
                                                type="email" disabled value={editForm.email || ''} 
                                                className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl font-medium text-sm text-slate-500 cursor-not-allowed"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Phone Number</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.phone_number || editForm.phone || ''} 
                                                onChange={e => handleFormChange('phone_number', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Date of Birth</label>
                                            <input 
                                                type="date" disabled={!isAdmin} value={editForm.dob || ''} 
                                                onChange={e => handleFormChange('dob', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Gender</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.gender || 'Not Specified'} 
                                                onChange={e => handleFormChange('gender', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="Not Specified">Not Specified</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Blood Group</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.blood_group || 'O+'} 
                                                onChange={e => handleFormChange('blood_group', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => (
                                                    <option key={bg} value={bg}>{bg}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Marital Status</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.marital_status || 'Single'} 
                                                onChange={e => handleFormChange('marital_status', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="Single">Single</option>
                                                <option value="Married">Married</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 pt-4 flex items-center gap-2">
                                        <MapPin className="w-5 h-5 text-blue-600" /> Address & Emergency Contacts
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Current Residence Address</label>
                                            <textarea 
                                                rows={3} disabled={!isAdmin} value={editForm.contact_address || ''} 
                                                onChange={e => handleFormChange('contact_address', e.target.value)}
                                                placeholder="Street, City, State, ZIP code"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            ></textarea>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Permanent Address</label>
                                            <textarea 
                                                rows={3} disabled={!isAdmin} value={editForm.permanent_address || ''} 
                                                onChange={e => handleFormChange('permanent_address', e.target.value)}
                                                placeholder="Permanent home address"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TAB 2: EMPLOYMENT & STATUTORY */}
                            {activeTab === 'statutory' && (
                                <div className="space-y-6 animate-fadeIn">
                                    <div className="p-4 bg-blue-50/80 rounded-2xl border border-blue-200 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <ShieldCheck className="w-8 h-8 text-blue-600" />
                                            <div>
                                                <h4 className="text-sm font-bold text-blue-900">Geofence & Shift Assignment</h4>
                                                <p className="text-xs text-blue-700 mt-0.5">Assigned work locations enforce attendance boundaries during face check-in.</p>
                                            </div>
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 flex items-center gap-2">
                                        <Briefcase className="w-5 h-5 text-blue-600" /> Job Role & Organizational Placement
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Employee UID / ID Number</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.employee_id_no || ''} 
                                                onChange={e => handleFormChange('employee_id_no', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-sm text-blue-600 focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Designation / Title</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.designation || ''} 
                                                onChange={e => handleFormChange('designation', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Department / Team</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.department || ''} 
                                                onChange={e => handleFormChange('department', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Branch / Office</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.branch || editForm.office || ''} 
                                                onChange={e => handleFormChange('branch', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">System Role / Permissions</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.role || 'Employee'} 
                                                onChange={e => handleFormChange('role', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-sm text-indigo-600 focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="Employee">Employee</option>
                                                <option value="Admin">Admin</option>
                                                <option value="HR Admin">HR Admin</option>
                                                <option value="Company Admin">Company Admin</option>
                                                <option value="Super Admin">Super Admin</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Joining Date</label>
                                            <input 
                                                type="date" disabled={!isAdmin} value={editForm.joining_date || ''} 
                                                onChange={e => handleFormChange('joining_date', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 pt-4 flex items-center gap-2">
                                        <Clock className="w-5 h-5 text-blue-600" /> Geofence & Shift Configuration
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Work Attendance Mode</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.attendance_mode || 'Office'} 
                                                onChange={e => handleFormChange('attendance_mode', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="Office">Office Only (Geofence Enforced)</option>
                                                <option value="Remote">Remote Only (Any Location)</option>
                                                <option value="Hybrid">Hybrid (Flexible)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Assigned Work Location (Geofence)</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.attendance_location || editForm.office_location || ''} 
                                                onChange={e => handleFormChange('attendance_location', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="">No Specific Geofence Assigned</option>
                                                {workLocations.map(loc => (
                                                    <option key={loc.id} value={loc.name}>{loc.name} {loc.address ? `(${loc.address})` : ''}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Assigned Work Shift</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.shift_id || ''} 
                                                onChange={e => handleFormChange('shift_id', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="">Default General Shift (09:00 - 18:00)</option>
                                                {shifts.map(s => (
                                                    <option key={s.id} value={s.id}>{s.name} ({s.start_time} - {s.end_time})</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 pt-4 flex items-center gap-2">
                                        <Award className="w-5 h-5 text-blue-600" /> Statutory Numbers (PF / ESI / UAN)
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Provident Fund (PF) No.</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.pf_no || ''} 
                                                onChange={e => handleFormChange('pf_no', e.target.value)}
                                                placeholder="e.g. MH/BAN/0012345/000/0000123"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">ESI Insurance No.</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.esi_no || ''} 
                                                onChange={e => handleFormChange('esi_no', e.target.value)}
                                                placeholder="17 digit ESI number"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Universal Account No. (UAN)</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.uan_no || ''} 
                                                onChange={e => handleFormChange('uan_no', e.target.value)}
                                                placeholder="12 digit UAN"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TAB 3: SALARY & BANK DETAILS */}
                            {activeTab === 'salary' && (
                                <div className="space-y-6 animate-fadeIn">
                                    <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl text-white shadow-md flex items-center justify-between">
                                        <div>
                                            <div className="text-xs font-bold uppercase tracking-wider text-emerald-200">Total Annual CTC</div>
                                            <div className="text-3xl font-black mt-1">₹ {(editForm.ctc || 0).toLocaleString()}</div>
                                            <div className="text-xs text-emerald-100 mt-0.5">Monthly Cost: ₹ {Math.round((editForm.ctc || 0) / 12).toLocaleString()} / mo</div>
                                        </div>
                                        <DollarSign className="w-16 h-16 text-white/20" />
                                    </div>

                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 flex items-center gap-2">
                                        <CreditCard className="w-5 h-5 text-blue-600" /> Salary Structure (Monthly Breakdown)
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Annual CTC (₹)</label>
                                            <input 
                                                type="number" disabled={!isAdmin} value={editForm.ctc || 0} 
                                                onChange={e => {
                                                    const val = Number(e.target.value);
                                                    handleFormChange('ctc', val);
                                                    handleFormChange('basic_salary', Math.round(val * 0.4 / 12));
                                                    handleFormChange('hra', Math.round(val * 0.2 / 12));
                                                    handleFormChange('special_allowance', Math.round(val * 0.4 / 12));
                                                }}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-emerald-600 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Basic Salary (40% mo)</label>
                                            <input 
                                                type="number" disabled={!isAdmin} value={editForm.basic_salary || 0} 
                                                onChange={e => handleFormChange('basic_salary', Number(e.target.value))}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">HRA (20% mo)</label>
                                            <input 
                                                type="number" disabled={!isAdmin} value={editForm.hra || 0} 
                                                onChange={e => handleFormChange('hra', Number(e.target.value))}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Special Allowance (mo)</label>
                                            <input 
                                                type="number" disabled={!isAdmin} value={editForm.special_allowance || 0} 
                                                onChange={e => handleFormChange('special_allowance', Number(e.target.value))}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 pt-4 flex items-center gap-2">
                                        <Building2 className="w-5 h-5 text-blue-600" /> Bank Account & Disbursement Info
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Account Holder Name</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.name || `${editForm.first_name} ${editForm.last_name}`} 
                                                className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl font-medium text-sm text-slate-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Bank Account Number</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.bank_account_no || ''} 
                                                onChange={e => handleFormChange('bank_account_no', e.target.value)}
                                                placeholder="11-18 digit account number"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">IFSC / Routing Code</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.ifsc_code || ''} 
                                                onChange={e => handleFormChange('ifsc_code', e.target.value.toUpperCase())}
                                                placeholder="e.g. HDFC0001234"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-mono text-sm uppercase focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Bank Name</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.bank_name || ''} 
                                                onChange={e => handleFormChange('bank_name', e.target.value)}
                                                placeholder="e.g. HDFC Bank, SBI, ICICI"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Bank Branch Name</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.bank_branch_name || ''} 
                                                onChange={e => handleFormChange('bank_branch_name', e.target.value)}
                                                placeholder="e.g. MG Road Branch"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Payment Mode</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.payment_mode || 'Bank Transfer'} 
                                                onChange={e => handleFormChange('payment_mode', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="Bank Transfer">Bank Transfer (NEFT / IMPS)</option>
                                                <option value="Cheque">Account Payee Cheque</option>
                                                <option value="Cash">Cash Disbursement</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TAB 4: TAX PROFILE */}
                            {activeTab === 'tax' && (
                                <div className="space-y-6 animate-fadeIn">
                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-blue-600" /> Statutory Identifiers & Tax Regime
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">PAN Card Number</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.pan_card_no || ''} 
                                                onChange={e => handleFormChange('pan_card_no', e.target.value.toUpperCase())}
                                                placeholder="e.g. ABCDE1234F"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-mono text-sm uppercase font-bold text-slate-800 focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Aadhaar Number / National ID</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.aadhaar_no || ''} 
                                                onChange={e => handleFormChange('aadhaar_no', e.target.value)}
                                                placeholder="12 digit Aadhaar"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Income Tax Regime</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.tax_regime || 'New Regime'} 
                                                onChange={e => handleFormChange('tax_regime', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-sm text-blue-600 focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="New Regime">New Tax Regime (Default u/s 115BAC)</option>
                                                <option value="Old Regime">Old Tax Regime (With Exemptions)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">TDS Deduction Rate (%)</label>
                                            <input 
                                                type="number" step="0.5" disabled={!isAdmin} value={editForm.tds_rate || 0} 
                                                onChange={e => handleFormChange('tds_rate', Number(e.target.value))}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">PF Exemption Applicable</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.pf_exemption ? 'Yes' : 'No'} 
                                                onChange={e => handleFormChange('pf_exemption', e.target.value === 'Yes' ? 1 : 0)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="No">No (Standard PF Deduction)</option>
                                                <option value="Yes">Yes (Exempted from PF)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Professional Tax (PT) Deduction</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.professional_tax === 0 ? 'No' : 'Yes'} 
                                                onChange={e => handleFormChange('professional_tax', e.target.value === 'Yes' ? 1 : 0)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="Yes">Yes (Standard ₹200/mo)</option>
                                                <option value="No">No (Exempted / Not Applicable)</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TAB 5: POLICY & RULES */}
                            {activeTab === 'policy' && (
                                <div className="space-y-6 animate-fadeIn">
                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 flex items-center gap-2">
                                        <ShieldCheck className="w-5 h-5 text-blue-600" /> Organizational Leave & Work Policies
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Assigned Leave Policy</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.leave_policy || 'General Policy'} 
                                                onChange={e => handleFormChange('leave_policy', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-800 focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="General Policy">General Policy (18 Casual, 12 Sick, 15 Earned)</option>
                                                <option value="Management Policy">Management Policy (Unlimited Leaves)</option>
                                                <option value="Probation Policy">Probation Policy (1 Casual per month only)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Weekly Off Schedule</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.weekly_offs || 'Saturday & Sunday'} 
                                                onChange={e => handleFormChange('weekly_offs', e.target.value)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="Saturday & Sunday">5 Days Week (Saturday & Sunday Off)</option>
                                                <option value="Sunday Only">6 Days Week (Sunday Only Off)</option>
                                                <option value="Rotational">Rotational Shift Offs</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Overtime (OT) Applicable</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.overtime_applicable === 0 ? 'No' : 'Yes'} 
                                                onChange={e => handleFormChange('overtime_applicable', e.target.value === 'Yes' ? 1 : 0)}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="Yes">Yes (Eligible for 1.5x Overtime Pay)</option>
                                                <option value="No">No (Exempted / Management Role)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Remote Check-in Permission</label>
                                            <select 
                                                disabled={!isAdmin} value={editForm.attendance_mode === 'Remote' || editForm.is_remote === 1 ? 'Yes' : 'No'} 
                                                onChange={e => {
                                                    const isRem = e.target.value === 'Yes';
                                                    handleFormChange('is_remote', isRem ? 1 : 0);
                                                    handleFormChange('attendance_mode', isRem ? 'Remote' : 'Office');
                                                }}
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            >
                                                <option value="No">No (Must be inside Geofence boundary)</option>
                                                <option value="Yes">Yes (Allowed to check-in from anywhere)</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TAB 6: ADDITIONAL INFO & DOCS */}
                            {activeTab === 'additional' && (
                                <div className="space-y-6 animate-fadeIn">
                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 flex items-center gap-2">
                                        <Award className="w-5 h-5 text-blue-600" /> Qualifications & Professional Credentials
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Highest Educational Qualification</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.education_qualification || ''} 
                                                onChange={e => handleFormChange('education_qualification', e.target.value)}
                                                placeholder="e.g. B.Tech in Computer Science, IIT Bombay"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Total Previous Work Experience</label>
                                            <input 
                                                type="text" disabled={!isAdmin} value={editForm.work_experience || ''} 
                                                onChange={e => handleFormChange('work_experience', e.target.value)}
                                                placeholder="e.g. 4 Years 6 Months"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Professional Certifications / Skills</label>
                                            <textarea 
                                                rows={2} disabled={!isAdmin} value={editForm.certifications || ''} 
                                                onChange={e => handleFormChange('certifications', e.target.value)}
                                                placeholder="e.g. AWS Certified Solutions Architect, Scrum Master, PMP"
                                                className="w-full p-3 bg-white border border-slate-200 rounded-xl font-medium text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                                            ></textarea>
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 pt-4 flex items-center gap-2">
                                        <Upload className="w-5 h-5 text-blue-600" /> Digital Document Repository
                                    </h3>
                                    <div className="p-6 bg-white rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-center">
                                        <FileText className="w-12 h-12 text-blue-500 mb-2" />
                                        <h4 className="font-bold text-slate-800 text-sm">Upload KYC / Address Proof / Offer Letter</h4>
                                        <p className="text-xs text-slate-500 mt-1 max-w-md">Supported formats: PDF, JPG, PNG (Max 10MB). Stored securely in Supabase Document Vault.</p>
                                        
                                        {isAdmin && (
                                            <button 
                                                type="button"
                                                onClick={() => alert('simulated document upload: stored in vault')}
                                                className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                                            >
                                                Select Files to Upload
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* TAB 7: AUDIT TRAIL */}
                            {activeTab === 'audit' && (
                                <div className="space-y-6 animate-fadeIn">
                                    <h3 className="text-lg font-black text-slate-800 border-b border-slate-200 pb-3 flex items-center gap-2">
                                        <Clock className="w-5 h-5 text-blue-600" /> Profile Activity & Modification Logs
                                    </h3>
                                    <div className="space-y-4">
                                        <div className="p-4 bg-white rounded-xl border border-slate-200 flex items-start gap-4">
                                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 font-bold text-xs">
                                                360°
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-slate-800">360° Profile Editor Initialized</div>
                                                <p className="text-xs text-slate-500 mt-0.5">Enterprise profile record active with 7 comprehensive governance modules.</p>
                                                <span className="text-[10px] text-slate-400 mt-1 block">Recorded on: {editForm.created_at || 'System Launch'}</span>
                                            </div>
                                        </div>
                                        <div className="p-4 bg-white rounded-xl border border-slate-200 flex items-start gap-4">
                                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 font-bold text-xs">
                                                GEO
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-slate-800">Geofence Attendance Rules Validated</div>
                                                <p className="text-xs text-slate-500 mt-0.5">Assigned to: {editForm.attendance_location || editForm.office_location || 'Default HQ Office'} ({editForm.attendance_mode || 'Office'} mode).</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                        </div>

                        {/* Modal Footer Controls */}
                        <div className="bg-white p-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 shrink-0">
                            <button
                                onClick={() => window.print()}
                                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-colors flex items-center gap-2"
                            >
                                <Printer className="w-4 h-4" /> Print Profile 360° Summary
                            </button>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setSelectedEmployee(null)}
                                    className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-colors"
                                >
                                    Close
                                </button>
                                {isAdmin && (
                                    <button
                                        onClick={handleSaveProfile}
                                        disabled={saving}
                                        className="px-8 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black rounded-xl text-sm shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {saving ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                Saving Record...
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle2 className="w-5 h-5" /> Save 360° Profile Changes
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            )}

            {/* Add New Employee Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-fadeIn">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 md:p-8 border border-slate-200 relative">
                        <button 
                            onClick={() => setShowAddModal(false)}
                            className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h2 className="text-2xl font-black text-slate-800 mb-1 flex items-center gap-2">
                            <Plus className="w-6 h-6 text-blue-600" /> Register New Employee
                        </h2>
                        <p className="text-xs text-slate-500 mb-6">Create base credentials. You can then open their 360° profile to add salary and statutory details.</p>

                        <form onSubmit={handleCreateEmployee} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">First Name *</label>
                                    <input 
                                        required type="text" value={newEmpForm.first_name}
                                        onChange={e => setNewEmpForm({ ...newEmpForm, first_name: e.target.value })}
                                        placeholder="e.g. Rahul"
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Last Name *</label>
                                    <input 
                                        required type="text" value={newEmpForm.last_name}
                                        onChange={e => setNewEmpForm({ ...newEmpForm, last_name: e.target.value })}
                                        placeholder="e.g. Sharma"
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Email Address (Login ID) *</label>
                                    <input 
                                        required type="email" value={newEmpForm.email}
                                        onChange={e => setNewEmpForm({ ...newEmpForm, email: e.target.value })}
                                        placeholder="rahul.sharma@company.com"
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Phone Number</label>
                                    <input 
                                        type="text" value={newEmpForm.phone_number}
                                        onChange={e => setNewEmpForm({ ...newEmpForm, phone_number: e.target.value })}
                                        placeholder="+91 9876543210"
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Assigned Shift</label>
                                    <select
                                        value={newEmpForm.shift_id}
                                        onChange={e => setNewEmpForm({ ...newEmpForm, shift_id: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    >
                                        <option value="">Default General Shift</option>
                                        {shifts.map(s => (
                                            <option key={s.id} value={s.id}>{s.name} ({s.start_time} - {s.end_time})</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Basic Salary (₹ / Month)</label>
                                    <input 
                                        type="number" value={newEmpForm.basic_salary}
                                        onChange={e => setNewEmpForm({ ...newEmpForm, basic_salary: Number(e.target.value) })}
                                        placeholder="50000"
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Department</label>
                                    <input 
                                        type="text" value={newEmpForm.department}
                                        onChange={e => setNewEmpForm({ ...newEmpForm, department: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Designation</label>
                                    <input 
                                        type="text" value={newEmpForm.designation}
                                        onChange={e => setNewEmpForm({ ...newEmpForm, designation: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Branch / Office</label>
                                    <input 
                                        type="text" value={newEmpForm.branch}
                                        onChange={e => setNewEmpForm({ ...newEmpForm, branch: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Initial Role</label>
                                    <select 
                                        value={newEmpForm.role}
                                        onChange={e => setNewEmpForm({ ...newEmpForm, role: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-bold text-blue-600 focus:ring-2 focus:ring-blue-600 outline-none"
                                    >
                                        <option value="Employee">Employee</option>
                                        <option value="Admin">Admin</option>
                                        <option value="HR Admin">HR Admin</option>
                                        <option value="Company Admin">Company Admin</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-blue-500/25 transition-all"
                                >
                                    {saving ? 'Creating...' : 'Register Employee'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployeeDirectory;
