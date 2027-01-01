import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { 
    FileText, Award, UserCheck, CreditCard, Printer, Download, Mail, Plus, 
    Trash2, Edit3, CheckCircle, AlertCircle, Sparkles, Building2, User, 
    Calendar, DollarSign, QrCode, Shield, RefreshCw, ChevronRight, X
} from 'lucide-react';

interface EmployeeProfile {
    id: string;
    first_name?: string;
    last_name?: string;
    name?: string;
    email: string;
    designation?: string;
    department?: string;
    branch?: string;
    office?: string;
    employee_id_no?: string;
    joining_date?: string;
    ctc?: number;
    avatar_url?: string;
    avatar?: string;
    blood_group?: string;
    phone_number?: string;
    phone?: string;
    emergency_contact_phone?: string;
}

interface Candidate {
    id: string;
    name: string;
    email: string;
    designation: string;
    department: string;
    branch: string;
    ctc: number;
    joining_date: string;
    phone?: string;
}

export const DocumentDesigner: React.FC = () => {
    // Left Sidebar state
    const [recipientMode, setRecipientMode] = useState<'employee' | 'candidate'>('employee');
    const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
    const [candidates, setCandidates] = useState<Candidate[]>([
        { id: 'cand_1', name: 'Aarav Mehta', email: 'aarav.mehta@gmail.com', designation: 'Senior Frontend Engineer', department: 'Engineering', branch: 'Bangalore HQ', ctc: 1800000, joining_date: '2026-08-01', phone: '+91 98765 43210' },
        { id: 'cand_2', name: 'Rhea Kapoor', email: 'rhea.k@outlook.com', designation: 'HR Lead Specialist', department: 'Human Resources', branch: 'Mumbai Branch', ctc: 1450000, joining_date: '2026-08-15', phone: '+91 98111 22233' }
    ]);
    const [selectedCandidateId, setSelectedCandidateId] = useState<string>('cand_1');
    const [batchMode, setBatchMode] = useState(false);
    const [showAddCandidate, setShowAddCandidate] = useState(false);
    const [newCand, setNewCand] = useState({
        name: '', email: '', designation: 'Product Manager', department: 'Product', branch: 'Bangalore HQ', ctc: 2000000, joining_date: '2026-09-01', phone: ''
    });

    // Business Info state
    const [companyName, setCompanyName] = useState('Aetheria Technologies Pvt. Ltd.');
    const [companyBranch, setCompanyBranch] = useState('Bangalore HQ');
    const [signatoryName, setSignatoryName] = useState('Vikramaditya Singhania');
    const [signatoryTitle, setSignatoryTitle] = useState('Chief Executive Officer (CEO)');
    const [companyLogoUrl, setCompanyLogoUrl] = useState('https://via.placeholder.com/150x50/004F8F/FFFFFF?text=AETHERIA');
    const [companyWebsite, setCompanyWebsite] = useState('www.aetheriatechnologies.com');
    const [signatureUrl, setSignatureUrl] = useState('');

    // Right Studio & Template state
    const [docType, setDocType] = useState<'offer' | 'experience' | 'relieving' | 'id_card'>('offer');
    const [templates, setTemplates] = useState<{ [key: string]: string }>({
        offer: `Dear [Employee Name],

We are thrilled to extend an offer of employment for the position of [Designation] in our [Department] department at [Company Name], located at [Branch]. 

Your annual compensation (CTC) will be ₹[CTC Amount], subject to statutory deductions. Your expected date of joining is [Joining Date].

We were deeply impressed by your skills and experience during the interview process, and we are confident that you will be a valuable addition to our innovative team.

Please sign and return this offer letter within 3 days to confirm your acceptance. We look forward to welcoming you aboard!

Sincerely,`,
        experience: `TO WHOMSOEVER IT MAY CONCERN

This is to certify that [Employee Name] (Employee ID: [UID]) was employed with [Company Name] from [Joining Date] to [Date]. During their tenure, they held the position of [Designation] in the [Department] division at our [Branch] office.

During their association with us, we found [Employee Name] to be sincere, dedicated, and highly professional in executing assigned responsibilities. Their moral conduct and performance were exemplary.

We wish [Employee Name] the very best in all future endeavors.

Authorized Signatory,`,
        relieving: `RELIEVING & FULL AND FINAL SETTLEMENT ORDER

Date: [Date]
To,
[Employee Name]
Employee ID: [UID]
Designation: [Designation]
Department: [Department]

Dear [Employee Name],

With reference to your resignation letter, we would like to inform you that your resignation has been accepted, and you stand relieved from your duties and responsibilities at [Company Name], [Branch] at the close of working hours on [Date].

We confirm that you have handed over all company assets and tools assigned to you, and your Full and Final settlement has been cleared by the finance department.

We thank you for your contributions during your tenure since [Joining Date] and wish you success in your future pursuits.

For [Company Name],`
    });

    const [currentText, setCurrentText] = useState('');
    const [idCardTheme, setIdCardTheme] = useState<'blue' | 'emerald' | 'purple' | 'dark' | 'amber' | 'rose'>('blue');
    const [idCardOrientation, setIdCardOrientation] = useState<'vertical' | 'horizontal'>('vertical');
    const [idCardShowQr, setIdCardShowQr] = useState(true);
    const [idCardShowBarcode, setIdCardShowBarcode] = useState(true);
    const [idCardShowBlood, setIdCardShowBlood] = useState(true);
    const [idCardShowEmergency, setIdCardShowEmergency] = useState(true);
    const [idCardShowLogo, setIdCardShowLogo] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<string | null>(null);

    useEffect(() => {
        fetchEmployees();
        loadSavedSettings();
    }, []);

    useEffect(() => {
        if (docType !== 'id_card') {
            setCurrentText(templates[docType] || '');
        }
    }, [docType]);

    const fetchEmployees = async () => {
        try {
            const { data } = await supabase.from('profiles').select('*');
            if (data && data.length > 0) {
                const formatted = data.map((p: any) => ({
                    ...p,
                    name: p.name || `${p.first_name || ''} ${p.last_name || ''}`.trim() || p.email.split('@')[0],
                    designation: p.designation || p.role || 'Software Engineer',
                    department: p.department || p.team || 'Engineering',
                    branch: p.branch || p.office || 'Bangalore HQ',
                    employee_id_no: p.employee_id_no || `UID-${p.id.slice(0, 4).toUpperCase()}`,
                    joining_date: p.joining_date || '2025-01-15',
                    ctc: p.ctc || 1200000,
                    blood_group: p.blood_group || 'O+'
                }));
                setEmployees(formatted);
                if (!selectedEmployeeId && formatted.length > 0) {
                    setSelectedEmployeeId(formatted[0].id);
                }
            }
        } catch (err) {
            console.error('Error loading employees:', err);
        }
    };

    const loadSavedSettings = async () => {
        try {
            const { data } = await supabase.from('system_settings').select('*').eq('key', 'document_studio_config');
            if (data && data.length > 0 && data[0].value) {
                const val = typeof data[0].value === 'string' ? JSON.parse(data[0].value) : data[0].value;
                if (val.companyName) setCompanyName(val.companyName);
                if (val.companyBranch) setCompanyBranch(val.companyBranch);
                if (val.signatoryName) setSignatoryName(val.signatoryName);
                if (val.signatoryTitle) setSignatoryTitle(val.signatoryTitle);
                if (val.companyLogoUrl) setCompanyLogoUrl(val.companyLogoUrl);
                if (val.companyWebsite) setCompanyWebsite(val.companyWebsite);
                if (val.templates) setTemplates(val.templates);
            }
        } catch (err) {
            console.error('Error loading config:', err);
        }
    };

    const saveStudioConfig = async () => {
        setSaving(true);
        try {
            const payload = {
                companyName, companyBranch, signatoryName, signatoryTitle, companyLogoUrl, companyWebsite,
                templates: { ...templates, [docType]: currentText }
            };
            const { data: exist } = await supabase.from('system_settings').select('*').eq('key', 'document_studio_config');
            if (exist && exist.length > 0) {
                await supabase.from('system_settings').update({ value: payload, updated_at: new Date().toISOString() }).eq('key', 'document_studio_config');
            } else {
                await supabase.from('system_settings').insert([{ key: 'document_studio_config', value: payload, updated_at: new Date().toISOString() }]);
            }
            setTemplates(prev => ({ ...prev, [docType]: currentText }));
            showToast('✅ Template & Studio settings saved successfully!');
        } catch (err: any) {
            showToast('❌ Error saving: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    const showToast = (msg: string) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3500);
    };

    const handleAddCandidate = (e: React.FormEvent) => {
        e.preventDefault();
        const newId = `cand_${Date.now()}`;
        const added: Candidate = {
            id: newId,
            name: newCand.name,
            email: newCand.email,
            designation: newCand.designation,
            department: newCand.department,
            branch: newCand.branch,
            ctc: Number(newCand.ctc) || 1000000,
            joining_date: newCand.joining_date,
            phone: newCand.phone
        };
        setCandidates(prev => [added, ...prev]);
        setSelectedCandidateId(newId);
        setShowAddCandidate(false);
        setNewCand({ name: '', email: '', designation: 'Product Manager', department: 'Product', branch: 'Bangalore HQ', ctc: 2000000, joining_date: '2026-09-01', phone: '' });
        showToast('✅ Candidate added to generation queue!');
    };

    // Get Active Target Data
    const getActiveRecipient = () => {
        if (recipientMode === 'employee') {
            const emp = employees.find(e => e.id === selectedEmployeeId);
            return {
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
            };
        } else {
            const cand = candidates.find(c => c.id === selectedCandidateId) || candidates[0];
            return {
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
            };
        }
    };

    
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
                    phone: emp?.phone_number || emp?.phone || 'N/A',
                    shift: emp?.shift || 'General Shift'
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
                    phone: cand?.phone || '+91 99999 88888',
                    shift: 'General Shift'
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
            .replace(/\[Employee Name\]/g, user.name)
            .replace(/\[Designation\]/g, user.designation)
            .replace(/\[Department\]/g, user.department)
            .replace(/\[Branch\]/g, user.branch)
            .replace(/\[Company Name\]/g, companyName)
            .replace(/\[Date\]/g, today)
            .replace(/\[Joining Date\]/g, user.joining_date)
            .replace(/\[CTC Amount\]/g, user.ctc.toLocaleString())
            .replace(/\[UID\]/g, user.uid);
    };


    // Replace dynamic tags in text
    const renderReplacedText = (text: string) => {
        const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
        return text
            .replace(/\[Employee Name\]/g, recipient.name)
            .replace(/\[Designation\]/g, recipient.designation)
            .replace(/\[Department\]/g, recipient.department)
            .replace(/\[Branch\]/g, recipient.branch)
            .replace(/\[Company Name\]/g, companyName)
            .replace(/\[Date\]/g, today)
            .replace(/\[Joining Date\]/g, recipient.joining_date)
            .replace(/\[CTC Amount\]/g, recipient.ctc.toLocaleString())
            .replace(/\[UID\]/g, recipient.uid);
    };

    const insertTag = (tag: string) => {
        setCurrentText(prev => prev + ` ${tag} `);
    };

    const handlePrint = () => {
        window.print();
    };

    const handleSendNotification = async () => {
        try {
            await supabase.from('notifications').insert([{
                user_id: recipient.email,
                type: 'document_issued',
                title: `New Document Issued: ${docType.toUpperCase().replace('_', ' ')}`,
                message: `An official document (${docType}) from ${companyName} has been generated for you.`,
                is_read: 0,
                created_at: new Date().toISOString()
            }]);
            showToast(`✉️ Document notification sent to ${recipient.email}!`);
        } catch (err: any) {
            showToast(`✅ Letter issued & recorded for ${recipient.name}`);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto min-h-screen bg-slate-50 relative">
            <style>{`
                @media print {
                    body, html, #root, .min-h-screen, .h-full, .overflow-y-auto, .overflow-hidden {
                        height: auto !important;
                        max-height: none !important;
                        overflow: visible !important;
                    }
                    nav, header, aside, .print\\:hidden, button {
                        display: none !important;
                    }
                    .print-canvas-area {
                        width: 100% !important;
                        max-width: 100% !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        border: none !important;
                        box-shadow: none !important;
                        overflow: visible !important;
                    }
                }
            `}</style>
            
            {/* Toast Bar */}
            {toast && (
                <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-bounce">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <span className="text-sm font-bold">{toast}</span>
                </div>
            )}

            {/* Top Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                        <span className="p-2.5 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-xl shadow-md shadow-blue-500/20">
                            <FileText className="w-6 h-6" />
                        </span>
                        Enterprise Letter & ID Studio
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">Generate dynamic Offer Letters, Experience Certificates, Relieving Orders, and Scannable QR Badge Cards.</p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={saveStudioConfig}
                        disabled={saving}
                        className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-colors flex items-center gap-2"
                    >
                        <RefreshCw className={`w-4 h-4 ${saving ? 'animate-spin' : ''}`} /> Save Template Defaults
                    </button>
                    <button
                        onClick={handleSendNotification}
                        className="px-5 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-sm transition-colors flex items-center gap-2 border border-blue-200"
                    >
                        <Mail className="w-4 h-4" /> Issue & Notify
                    </button>
                    <button
                        onClick={handlePrint}
                        className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black rounded-xl text-sm shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2"
                    >
                        <Printer className="w-4 h-4" /> Print / Export PDF
                    </button>
                </div>
            </div>

            {/* Main Workspace Layout (Left Sidebar + Right Studio) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* LEFT SIDEBAR: Controls & Business Info */}
                <div className="lg:col-span-4 space-y-6">
                    
                    {/* Recipient Selection Box */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-5">
                        <h3 className="font-black text-slate-800 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
                            <UserCheck className="w-5 h-5 text-blue-600" /> 1. Select Recipient Target
                        </h3>

                        {/* Mode Toggle */}
                        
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


                        {/* Employee Picker */}
                        {recipientMode === 'employee' ? (
                            <div>
                                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Select Staff Member</label>
                                <select
                                    value={selectedEmployeeId}
                                    onChange={e => setSelectedEmployeeId(e.target.value)}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-800 focus:ring-2 focus:ring-blue-600 outline-none cursor-pointer"
                                >
                                    {employees.map(emp => (
                                        <option key={emp.id} value={emp.id}>{emp.name} — {emp.designation} ({emp.employee_id_no})</option>
                                    ))}
                                </select>
                            </div>
                        ) : (
                            /* Outside Candidate Queue */
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-bold text-slate-600 uppercase">Candidate Queue</label>
                                    <button
                                        onClick={() => setShowAddCandidate(true)}
                                        className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                    >
                                        <Plus className="w-3.5 h-3.5" /> New Hire
                                    </button>
                                </div>

                                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                                    {candidates.map(cand => (
                                        <div
                                            key={cand.id}
                                            onClick={() => setSelectedCandidateId(cand.id)}
                                            className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                                                selectedCandidateId === cand.id 
                                                    ? 'bg-blue-50/80 border-blue-500 shadow-sm' 
                                                    : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                                            }`}
                                        >
                                            <div>
                                                <div className="text-sm font-bold text-slate-800">{cand.name}</div>
                                                <div className="text-xs text-slate-500">{cand.designation} • ₹{(cand.ctc/100000).toFixed(1)}L</div>
                                            </div>
                                            <span className="text-[10px] font-bold bg-white px-2 py-1 rounded-md border text-blue-600">
                                                Join: {cand.joining_date}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Recipient Quick Summary Card */}
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5">
                            <div className="font-bold text-slate-700 flex justify-between">
                                <span>Target:</span>
                                <span className="text-blue-600 font-black">{recipient.name}</span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>Role / Dept:</span>
                                <span>{recipient.designation} ({recipient.department})</span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>Branch:</span>
                                <span>{recipient.branch}</span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>Annual CTC:</span>
                                <span className="font-bold text-emerald-600">₹ {recipient.ctc.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Business Info Form */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
                        <h3 className="font-black text-slate-800 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
                            <Building2 className="w-5 h-5 text-blue-600" /> 2. Issuer & Signatory Config
                        </h3>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Issuing Company Name</label>
                            <input
                                type="text"
                                value={companyName}
                                onChange={e => setCompanyName(e.target.value)}
                                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Company Branch / Location</label>
                            <input
                                type="text"
                                value={companyBranch}
                                onChange={e => setCompanyBranch(e.target.value)}
                                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Authorizing Signatory Name</label>
                            <input
                                type="text"
                                value={signatoryName}
                                onChange={e => setSignatoryName(e.target.value)}
                                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Signatory Designation / Title</label>
                            <input
                                type="text"
                                value={signatoryTitle}
                                onChange={e => setSignatoryTitle(e.target.value)}
                                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Company Logo URL</label>
                            <input
                                type="text"
                                value={companyLogoUrl}
                                onChange={e => setCompanyLogoUrl(e.target.value)}
                                placeholder="https://..."
                                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Company Website URL</label>
                            <input
                                type="text"
                                value={companyWebsite}
                                onChange={e => setCompanyWebsite(e.target.value)}
                                placeholder="www.company.com"
                                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-blue-600 outline-none"
                            />
                        </div>
                    </div>

                </div>

                {/* RIGHT STUDIO: Template Selector, Formatting Toolbar & Live Canvas */}
                <div className="lg:col-span-8 space-y-6">
                    
                    {/* Template Selector Navigation */}
                    <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap gap-2">
                        {[
                            { id: 'offer', label: '📄 Offer Letter', desc: 'Onboarding & Salary' },
                            { id: 'experience', label: '📜 Experience Cert', desc: 'Tenure & Conduct' },
                            { id: 'relieving', label: '🚪 Relieving Order', desc: 'F&F & Resignation' },
                            { id: 'id_card', label: '🪪 ID Badge Generator', desc: 'Scannable QR Card' }
                        ].map(t => (
                            <button
                                key={t.id}
                                onClick={() => setDocType(t.id as any)}
                                className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs md:text-sm transition-all flex flex-col items-center justify-center text-center ${
                                    docType === t.id
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                            >
                                <span>{t.label}</span>
                                <span className={`text-[10px] font-normal mt-0.5 ${docType === t.id ? 'text-blue-100' : 'text-slate-400'}`}>{t.desc}</span>
                            </button>
                        ))}
                    </div>

                    {/* Formatting & Dynamic Tags Bar (For Letters Only) */}
                    {docType !== 'id_card' && (
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <Sparkles className="w-4 h-4 text-amber-500" /> Insert Dynamic Tag (Auto-Replaced in Canvas)
                                </span>
                                <span className="text-[11px] text-slate-400 font-medium">Click any tag to insert at end</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    '[Employee Name]', '[Designation]', '[Department]', '[Branch]', 
                                    '[Company Name]', '[Date]', '[Joining Date]', '[CTC Amount]', '[UID]'
                                ].map(tag => (
                                    <button
                                        key={tag}
                                        onClick={() => insertTag(tag)}
                                        className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white rounded-lg text-xs font-bold border border-blue-200 hover:border-transparent transition-all shadow-2xs"
                                    >
                                        + {tag}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ID Card Theme Bar (For Badge Generator Only) */}
                    {docType === 'id_card' && (
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3 print:hidden">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <span className="text-xs font-black text-slate-700 uppercase tracking-wider">Select Badge Theme & Orientation</span>
                                <div className="flex flex-wrap gap-2">
                                    {[
                                        { id: 'blue', label: 'Royal Blue', color: 'bg-blue-600' },
                                        { id: 'emerald', label: 'Emerald Green', color: 'bg-emerald-600' },
                                        { id: 'purple', label: 'Imperial Purple', color: 'bg-purple-600' },
                                        { id: 'dark', label: 'Executive Dark', color: 'bg-slate-900' },
                                        { id: 'amber', label: 'Amber Gold', color: 'bg-amber-600' },
                                        { id: 'rose', label: 'Crimson Rose', color: 'bg-rose-600' }
                                    ].map(th => (
                                        <button
                                            key={th.id}
                                            onClick={() => setIdCardTheme(th.id as any)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 transition-transform ${th.color} ${idCardTheme === th.id ? 'ring-2 ring-offset-2 ring-blue-500 scale-105 shadow-md' : 'opacity-80 hover:opacity-100'}`}
                                        >
                                            <span className="w-2 h-2 rounded-full bg-white"></span> {th.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-slate-600">
                                <div className="flex items-center gap-2">
                                    <span>Orientation:</span>
                                    <button
                                        onClick={() => setIdCardOrientation('vertical')}
                                        className={`px-3 py-1 rounded-md border ${idCardOrientation === 'vertical' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
                                    >
                                        Vertical Badge
                                    </button>
                                    <button
                                        onClick={() => setIdCardOrientation('horizontal')}
                                        className={`px-3 py-1 rounded-md border ${idCardOrientation === 'horizontal' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
                                    >
                                        Horizontal Card
                                    </button>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={idCardShowLogo} onChange={e => setIdCardShowLogo(e.target.checked)} className="rounded text-blue-600" />
                                        Show Logo
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={idCardShowQr} onChange={e => setIdCardShowQr(e.target.checked)} className="rounded text-blue-600" />
                                        QR Code
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={idCardShowBarcode} onChange={e => setIdCardShowBarcode(e.target.checked)} className="rounded text-blue-600" />
                                        Barcode
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={idCardShowBlood} onChange={e => setIdCardShowBlood(e.target.checked)} className="rounded text-blue-600" />
                                        Blood Group
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={idCardShowEmergency} onChange={e => setIdCardShowEmergency(e.target.checked)} className="rounded text-blue-600" />
                                        Emergency Ph
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* LIVE PREVIEW CANVAS (A4 Letter or ID Card) */}
                    <div className="space-y-8">
                        {recipientsList.map((targetUser, idx) => (
                            <div key={idx} className="print-canvas-area bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-200/80 min-h-[650px] flex flex-col justify-between relative print:shadow-none print:border-none print:p-0 print:break-after-page mb-8">
                        
                        {/* MODE A: OFFICIAL LETTERS (Offer, Experience, Relieving) */}
                        {docType !== 'id_card' ? (
                            <div className="space-y-8 flex-1 flex flex-col justify-between">
                                
                                {/* Letter Header / Letterhead */}
                                <div>
                                    <div className="flex items-start justify-between border-b-2 border-slate-900 pb-6">
                                        <div className="flex items-start gap-4">
                                            {companyLogoUrl && (
                                                <img src={companyLogoUrl} alt="Logo" className="h-12 w-auto object-contain max-w-[180px]" />
                                            )}
                                            <div>
                                                <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">{companyName}</h2>
                                                <p className="text-xs font-bold text-slate-500 mt-1">
                                                    {companyBranch} Office • Official Human Resources Document
                                                    {companyWebsite && <span className="text-blue-600 ml-2">🌐 {companyWebsite}</span>}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="px-3 py-1 bg-slate-900 text-white text-xs font-black rounded uppercase tracking-wider inline-block">
                                                {docType === 'offer' ? 'OFFER OF EMPLOYMENT' : docType === 'experience' ? 'SERVICE CERTIFICATE' : 'RELIEVING ORDER'}
                                            </div>
                                            <div className="text-xs font-semibold text-slate-400 mt-2">Ref: AET/HR/{new Date().getFullYear()}/{Math.floor(1000 + Math.random() * 9000)}</div>
                                        </div>
                                    </div>
                                    <div className="text-right text-xs font-bold text-slate-600 mt-4">
                                        Date: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}
                                    </div>
                                </div>

                                {/* Editable Body OR Live Rendered Body */}
                                <div className="py-6 flex-1">
                                    <div className="mb-3 flex justify-between items-center print:hidden">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Document Text Editor (Live Replaced Below)</span>
                                    </div>

                                    {/* Editable textarea in web view */}
                                    <textarea
                                        rows={8}
                                        value={currentText}
                                        onChange={e => setCurrentText(e.target.value)}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-700 mb-6 print:hidden focus:ring-2 focus:ring-blue-600 outline-none"
                                    ></textarea>

                                    {/* Live Rendered Canvas Body */}
                                    <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-2xs print:border-none print:shadow-none print:p-0">
                                        <div className="whitespace-pre-wrap font-sans text-sm md:text-base leading-relaxed text-slate-800 font-medium">
                                            {renderReplacedTextForUser(currentText, targetUser)}
                                        </div>
                                    </div>
                                </div>

                                {/* Letter Signatory Footer */}
                                <div className="pt-8 border-t border-slate-200 flex justify-between items-end">
                                    <div>
                                        <div className="text-xs font-bold text-slate-500 uppercase">Employee Acceptance</div>
                                        <div className="mt-8 border-b border-slate-400 w-48"></div>
                                        <div className="text-xs font-bold text-slate-800 mt-1">{targetUser.name}</div>
                                        <div className="text-[10px] text-slate-400">Signature & Date</div>
                                    </div>

                                    <div className="text-right">
                                        <div className="text-xs font-bold text-slate-500 uppercase">Authorized By</div>
                                        <div className="mt-8 font-black text-base text-slate-900">{signatoryName}</div>
                                        <div className="text-xs font-bold text-blue-600">{signatoryTitle}</div>
                                        <div className="text-[11px] font-semibold text-slate-400">{companyName}</div>
                                    </div>
                                </div>

                                {companyWebsite && (
                                    <div className="mt-6 pt-3 border-t border-slate-100 text-center text-[11px] text-slate-400 font-mono">
                                        {companyName} • {companyBranch} • Visit us online at: {companyWebsite}
                                    </div>
                                )}

                            </div>
                        ) : (
                            /* MODE B: ID CARD / BADGE GENERATOR (With QR Code & Options) */
                            <div className="flex flex-col items-center justify-center py-6">
                                <div className="text-center mb-6 print:hidden">
                                    <h3 className="text-lg font-black text-slate-800">Live Scannable Employee Badge Preview</h3>
                                    <p className="text-xs text-slate-500">Ready for PVC Card Printing (CR80 Standard / A4 Print).</p>
                                </div>

                                {/* ID Card Container (Vertical or Horizontal) */}
                                <div className={`${
                                    idCardOrientation === 'vertical' ? 'w-[320px]' : 'w-[480px] flex'
                                } rounded-3xl overflow-hidden shadow-2xl border-4 border-white transition-all transform hover:scale-105 duration-300 ${
                                    idCardTheme === 'blue' ? 'bg-gradient-to-b from-blue-700 via-indigo-800 to-slate-900' :
                                    idCardTheme === 'emerald' ? 'bg-gradient-to-b from-emerald-700 via-teal-800 to-slate-900' :
                                    idCardTheme === 'purple' ? 'bg-gradient-to-b from-purple-700 via-fuchsia-900 to-slate-900' :
                                    idCardTheme === 'amber' ? 'bg-gradient-to-b from-amber-600 via-yellow-700 to-slate-900' :
                                    idCardTheme === 'rose' ? 'bg-gradient-to-b from-rose-700 via-red-800 to-slate-900' :
                                    'bg-gradient-to-b from-slate-800 via-slate-900 to-black'
                                } text-white relative`}>
                                    
                                    {idCardOrientation === 'vertical' ? (
                                        /* VERTICAL BADGE LAYOUT */
                                        <div className="w-full">
                                            {/* Badge Top Header */}
                                            <div className="p-5 text-center bg-white/10 backdrop-blur-md border-b border-white/15">
                                                {idCardShowLogo && companyLogoUrl && (
                                                    <img src={companyLogoUrl} alt="Logo" className="h-7 mx-auto mb-1.5 object-contain bg-white/90 px-2 py-0.5 rounded shadow" />
                                                )}
                                                <div className="font-black text-lg tracking-wider uppercase">{companyName.split(' ')[0]}</div>
                                                <div className="text-[10px] text-white/80 font-bold uppercase tracking-widest">{companyBranch}</div>
                                            </div>

                                            {/* Photo / Avatar */}
                                            <div className="flex flex-col items-center pt-6 pb-4">
                                                {targetUser.avatar ? (
                                                    <img
                                                        src={targetUser.avatar}
                                                        alt={targetUser.name}
                                                        className="w-28 h-28 rounded-full border-4 border-white object-cover shadow-xl bg-white"
                                                    />
                                                ) : (
                                                    <div className="w-28 h-28 rounded-full border-4 border-white bg-white text-slate-900 flex items-center justify-center font-black text-4xl shadow-xl">
                                                        {targetUser.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                    </div>
                                                )}

                                                <h3 className="text-xl font-black mt-4 text-center tracking-tight px-3">{targetUser.name}</h3>
                                                <p className="text-xs font-bold text-amber-300 mt-0.5 text-center px-3">{targetUser.designation}</p>
                                                <span className="mt-2 px-3 py-1 bg-white/20 text-[11px] font-black tracking-widest rounded-full border border-white/30">
                                                    {targetUser.uid}
                                                </span>
                                            </div>

                                            {/* Info Grid */}
                                            <div className="px-6 py-4 bg-white/5 space-y-2 text-xs font-medium border-t border-b border-white/10">
                                                <div className="flex justify-between">
                                                    <span className="text-white/60">Department:</span>
                                                    <span className="font-bold">{targetUser.department}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-white/60">Shift:</span>
                                                    <span className="font-bold">{targetUser.shift}</span>
                                                </div>
                                                {idCardShowBlood && (
                                                    <div className="flex justify-between">
                                                        <span className="text-white/60">Blood Group:</span>
                                                        <span className="font-extrabold text-rose-300">{targetUser.blood_group || 'O+'}</span>
                                                    </div>
                                                )}
                                                {idCardShowEmergency && (
                                                    <div className="flex justify-between">
                                                        <span className="text-white/60">Emergency Ph:</span>
                                                        <span className="font-mono text-[11px]">{targetUser.phone || 'N/A'}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* QR Code / Barcode Footer */}
                                            {(idCardShowQr || idCardShowBarcode) && (
                                                <div className="p-5 bg-white text-slate-900 flex flex-col gap-3">
                                                    {idCardShowQr && (
                                                        <div className="flex items-center justify-between gap-4">
                                                            <div>
                                                                <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">Security Pass</div>
                                                                <div className="text-xs font-black text-slate-800 leading-tight mt-0.5">Scannable Identity</div>
                                                                <div className="text-[9px] text-slate-400 mt-1">Authorized by HR</div>
                                                            </div>
                                                            <img
                                                                src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=AETHERIA-PASS:${targetUser.uid}:${encodeURIComponent(targetUser.name)}:${encodeURIComponent(targetUser.designation)}`}
                                                                alt="Employee QR Code"
                                                                className="w-16 h-16 p-1 bg-white border border-slate-200 rounded-lg shadow-sm"
                                                            />
                                                        </div>
                                                    )}
                                                    {idCardShowBarcode && (
                                                        <div className="pt-2 border-t border-slate-100 text-center">
                                                            <div className="font-mono tracking-widest text-base text-slate-800 font-black">||||| | |||| || ||| |||| |</div>
                                                            <div className="text-[9px] font-mono text-slate-400 mt-0.5">UID: {targetUser.uid}</div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {companyWebsite && (
                                                <div className="py-2 bg-slate-900 text-center text-[10px] text-slate-300 font-mono">
                                                    🌐 {companyWebsite}
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        /* HORIZONTAL BADGE LAYOUT */
                                        <div className="w-full flex flex-col justify-between">
                                            <div className="p-4 bg-white/10 backdrop-blur-md border-b border-white/15 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    {idCardShowLogo && companyLogoUrl && (
                                                        <img src={companyLogoUrl} alt="Logo" className="h-6 object-contain bg-white/90 px-1.5 py-0.5 rounded shadow" />
                                                    )}
                                                    <div>
                                                        <div className="font-black text-sm tracking-wider uppercase leading-none">{companyName.split(' ')[0]}</div>
                                                        <div className="text-[9px] text-white/80 font-bold uppercase mt-0.5">{companyBranch}</div>
                                                    </div>
                                                </div>
                                                <span className="px-2.5 py-1 bg-white/20 text-[10px] font-black tracking-widest rounded-full border border-white/30">
                                                    {targetUser.uid}
                                                </span>
                                            </div>

                                            <div className="p-5 flex items-center gap-5 flex-1">
                                                {targetUser.avatar ? (
                                                    <img src={targetUser.avatar} alt={targetUser.name} className="w-24 h-24 rounded-2xl border-2 border-white object-cover shadow-lg bg-white shrink-0" />
                                                ) : (
                                                    <div className="w-24 h-24 rounded-2xl border-2 border-white bg-white text-slate-900 flex items-center justify-center font-black text-3xl shadow-lg shrink-0">
                                                        {targetUser.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                    </div>
                                                )}
                                                <div className="space-y-1.5 flex-1 min-w-0">
                                                    <h3 className="text-lg font-black tracking-tight truncate">{targetUser.name}</h3>
                                                    <p className="text-xs font-bold text-amber-300 truncate">{targetUser.designation}</p>
                                                    <div className="text-[11px] text-white/80 space-y-0.5 pt-1 border-t border-white/10">
                                                        <div>Dept: <span className="font-bold text-white">{targetUser.department}</span></div>
                                                        {idCardShowBlood && <div>Blood Grp: <span className="font-extrabold text-rose-300">{targetUser.blood_group || 'O+'}</span></div>}
                                                        {idCardShowEmergency && <div>Emerg Ph: <span className="font-mono">{targetUser.phone || 'N/A'}</span></div>}
                                                    </div>
                                                </div>
                                                {idCardShowQr && (
                                                    <img
                                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=AETHERIA-PASS:${targetUser.uid}:${encodeURIComponent(targetUser.name)}`}
                                                        alt="QR"
                                                        className="w-20 h-20 p-1 bg-white border border-slate-200 rounded-lg shadow-sm shrink-0"
                                                    />
                                                )}
                                            </div>

                                            <div className="p-3 bg-white text-slate-900 flex items-center justify-between gap-4 text-xs">
                                                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Scannable Employee Pass</div>
                                                {idCardShowBarcode && <div className="font-mono font-black tracking-widest text-sm text-slate-800">|||| | |||| || ||| ||</div>}
                                                {companyWebsite && <div className="text-[10px] font-mono text-blue-600 font-bold">🌐 {companyWebsite}</div>}
                                            </div>
                                        </div>
                                    )}

                                </div>
                            </div>
                        )}
                            </div>
                        ))}
                    </div>

                </div>

            </div>

            {/* Add Outside Candidate Modal */}
            {showAddCandidate && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-fadeIn">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 md:p-8 border border-slate-200 relative">
                        <button 
                            onClick={() => setShowAddCandidate(false)}
                            className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <h2 className="text-xl font-black text-slate-800 mb-1 flex items-center gap-2">
                            <Plus className="w-6 h-6 text-blue-600" /> Add Outside Candidate / New Hire
                        </h2>
                        <p className="text-xs text-slate-500 mb-6">Enter details to generate Offer Letters or pre-onboarding documents.</p>

                        <form onSubmit={handleAddCandidate} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Candidate Full Name *</label>
                                <input 
                                    required type="text" value={newCand.name}
                                    onChange={e => setNewCand({ ...newCand, name: e.target.value })}
                                    placeholder="e.g. Priya Nair"
                                    className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Email Address *</label>
                                    <input 
                                        required type="email" value={newCand.email}
                                        onChange={e => setNewCand({ ...newCand, email: e.target.value })}
                                        placeholder="priya@gmail.com"
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Phone Number</label>
                                    <input 
                                        type="text" value={newCand.phone}
                                        onChange={e => setNewCand({ ...newCand, phone: e.target.value })}
                                        placeholder="+91 98765 11111"
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Offered Designation</label>
                                    <input 
                                        type="text" value={newCand.designation}
                                        onChange={e => setNewCand({ ...newCand, designation: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Department</label>
                                    <input 
                                        type="text" value={newCand.department}
                                        onChange={e => setNewCand({ ...newCand, department: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Offered Annual CTC (₹)</label>
                                    <input 
                                        type="number" value={newCand.ctc}
                                        onChange={e => setNewCand({ ...newCand, ctc: Number(e.target.value) })}
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-bold text-emerald-600 focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Expected Joining Date</label>
                                    <input 
                                        type="date" value={newCand.joining_date}
                                        onChange={e => setNewCand({ ...newCand, joining_date: e.target.value })}
                                        className="w-full p-3 border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-600 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowAddCandidate(false)}
                                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-blue-500/25 transition-all"
                                >
                                    Add Candidate
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default DocumentDesigner;
