import React, { useState } from 'react';
import { UserProfile } from '../types';
import { SearchIcon, LockIcon, CheckIcon, CloseIcon, EditIcon, PlusIcon, DeleteIcon, ShieldIcon, UserIcon } from './Icons';
import LocationTimeLapse from './LocationTimeLapse';
import L from 'leaflet';
import Papa from 'papaparse';
import FaceRegistration from './FaceRegistration';
import { supabase } from '../supabaseClient';

// Fix for default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface UserManagementProps {
    users: any[];
    roles: string[];
    teams: string[];
    shifts: any[]; // Added shifts prop
    onUpdatePassword: (email: string, newPass: string) => void;
    onUpdateUser: (user: any) => void;
    onCreateUser: (user: any) => void;
    onApproveUser: (email: string, status: 'Approved' | 'Rejected') => void;
    onDeleteUser: (user: any) => void;
    locations: any[];
    currentUser?: any;
}

const UserManagement: React.FC<UserManagementProps> = ({
    users, roles, teams, locations, shifts, onUpdatePassword, onUpdateUser, onCreateUser, onApproveUser, onDeleteUser, currentUser
}) => {
    const [activeTab, setActiveTab] = useState<'All' | 'Pending'>('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<any | null>(null);
    const [modalMode, setModalMode] = useState<'ResetPassword' | 'Edit' | 'Create' | 'ViewLocation' | 'FaceSetup' | null>(null);
    const [uploading, setUploading] = useState(false);

    const downloadTemplate = () => {
        const headers = ["name", "email", "role", "phone", "team", "office", "salary", "shift_id", "password"];
        const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" +
            "John Doe,john@example.com,Employee,1234567890,Engineering,HQ,50000,,password123\n" +
            "Jane Smith,jane@example.com,Manager,0987654321,HR,HQ,75000,,securepass456";
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "employee_import_template.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Form State
    const [formData, setFormData] = useState({ name: '', email: '', role: 'Employee', phone: '', team: '', office: '', attendance_location: '', salary: 0, password: '', shift_id: '', company: '', weekly_offs: ['Sunday'], is_remote: false });
    const [successMsg, setSuccessMsg] = useState('');

    const filteredUsers = users.filter(u => {
        const matchesSearch = (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (u.email || '').toLowerCase().includes(searchTerm.toLowerCase());
        
        let roleMatches = true;
        if (currentUser) {
            if (['Company Admin', 'CEO'].includes(currentUser.role)) {
                // Hide Super Admin/Master Admin from company admins unless they are in the same company
                if (['Super Admin', 'Master Admin'].includes(u.role)) {
                   roleMatches = false;
                } else if (u.company !== currentUser.company) {
                   roleMatches = false;
                }
            } else if (['Site Admin', 'Site Manager'].includes(currentUser.role)) {
                const userOffice = u.office || u.office_location;
                const myOffice = currentUser.office || currentUser.office_location;
                if (userOffice !== myOffice) roleMatches = false;
            }
        }

        if (activeTab === 'Pending') {
            return matchesSearch && roleMatches && u.approvalStatus === 'Pending';
        }
        return matchesSearch && roleMatches && u.approvalStatus !== 'Pending';
    });

    const getVisibleRoles = () => {
        if (!currentUser) return roles;
        if (['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role)) return roles;
        if (currentUser.role === 'Master Admin') return roles.filter(r => r !== 'Super Admin');
        return roles.filter(r => !['Super Admin', 'Master Admin'].includes(r));
    };

    const pendingCount = users.filter(u => u.approvalStatus === 'Pending').length;

    const handleAction = (user: any, mode: 'ResetPassword' | 'Edit' | 'FaceSetup') => {
        setSelectedUser(user);
        setModalMode(mode);
        if (mode === 'Edit') {
            let parsedHolidays = ['Sunday'];
            try {
                if (user.weekly_offs) {
                    parsedHolidays = typeof user.weekly_offs === 'string' ? JSON.parse(user.weekly_offs) : user.weekly_offs;
                }
            } catch (e) {
                parsedHolidays = ['Sunday'];
            }

            setFormData({
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone || '',
                team: user.team || '',
                office: user.office || user.office_location || '',
                attendance_location: user.attendance_location || '',
                salary: user.salary ? parseFloat(user.salary.toString().replace(/[^0-9.]/g, '')) : 0,
                company: user.company || '',
                password: '',
                shift_id: user.shift_id || '',
                weekly_offs: parsedHolidays,
                is_remote: !!user.is_remote
            });
        } else {
            setFormData({ name: '', email: '', role: '', phone: '', team: '', office: '', attendance_location: '', salary: 0, password: '', shift_id: '', company: '', weekly_offs: ['Sunday'], is_remote: false });
        }
    };

    const handleCreate = () => {
        setSelectedUser(null);
        setModalMode('Create');
        setFormData({ name: '', email: '', role: 'Employee', phone: '', team: '', office: '', attendance_location: '', salary: 0, password: '', shift_id: '', company: '', weekly_offs: ['Sunday'], is_remote: false });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (modalMode === 'ResetPassword' && selectedUser) {
            onUpdatePassword(selectedUser.email, formData.password);
            setSuccessMsg(`Password updated for ${selectedUser.name}`);
        } else if (modalMode === 'Edit' && selectedUser) {
            const payload = { ...selectedUser, ...formData };
            delete payload.password;
            console.log('UserManagement Submitting:', payload);
            onUpdateUser(payload);
            setSuccessMsg(`User ${formData.name} updated`);
        } else if (modalMode === 'Create') {
            onCreateUser(formData);
            setSuccessMsg(`User ${formData.name} created`);
        }
        setModalMode(null);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    const handleViewLocation = (user: any) => {
        setSelectedUser(user);
        setModalMode('ViewLocation');
    };

    const handleGrantEmergencyAccess = (user: any) => {
        const twoHoursFromNow = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
        if (confirm(`Grant 2-Hour Emergency Access to ${user.name}? This will bypass 2FA.`)) {
            onUpdateUser({ ...user, emergency_access_expires_at: twoHoursFromNow });
            setSuccessMsg(`Emergency access granted to ${user.name}`);
            setTimeout(() => setSuccessMsg(''), 3000);
        }
    };

    const handleRevokeEmergencyAccess = (user: any) => {
        if (confirm(`Revoke Emergency Access for ${user.name}? They will require 2FA immediately.`)) {
            // Set to null to revoke
            onUpdateUser({ ...user, emergency_access_expires_at: null });
            setSuccessMsg(`Emergency access revoked for ${user.name}`);
            setTimeout(() => setSuccessMsg(''), 3000);
        }
    };

    const handleBulkUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setUploading(true);
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                let users = results.data;
                // Filter out empty rows
                users = users.filter((u: any) => u.email && u.email.trim() !== '' && u.name && u.name.trim() !== '');
                
                if (users.length === 0) {
                    alert('No valid users found in CSV.');
                    setUploading(false);
                    return;
                }
                
                try {
                    const res = await fetch('/api/profiles/bulk', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ users })
                    });
                    const data = await res.json();
                    if (data.success) {
                        setSuccessMsg(`Successfully imported ${data.imported} users.`);
                        setTimeout(() => window.location.reload(), 2000); // Quick refresh to load new users
                    } else {
                        alert(data.error || 'Failed to bulk import users.');
                    }
                } catch (err) {
                    console.error('Bulk upload error', err);
                    alert('Network error during bulk upload.');
                }
                setUploading(false);
            },
            error: (error) => {
                console.error('Error parsing CSV:', error);
                alert('Error parsing CSV file');
                setUploading(false);
            }
        });
        
        // Reset file input
        event.target.value = '';
    };

    // ... (handlers remain same)

    return (
        <div className="p-6 h-full flex flex-col bg-gray-50">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
                    <p className="text-sm text-gray-500">Manage employee accounts, roles, and approvals</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                    <div className="flex bg-white rounded-lg border border-gray-200 p-1">
                        <button
                            onClick={() => setActiveTab('All')}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'All' ? 'bg-gray-100 text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            All Users
                        </button>
                        <button
                            onClick={() => setActiveTab('Pending')}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all flex items-center gap-2 ${activeTab === 'Pending' ? 'bg-orange-50 text-orange-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Pending
                            {pendingCount > 0 && (
                                <span className="bg-orange-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{pendingCount}</span>
                            )}
                        </button>
                    </div>

                    <div className="relative">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-brand-primary w-full sm:w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    
                    <div className="flex gap-2">
                          <button
                              onClick={downloadTemplate}
                              className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium whitespace-nowrap"
                          >
                              Download Template
                          </button>
                          <label className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 border border-gray-200 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium whitespace-nowrap cursor-pointer">
                              {uploading ? 'Importing...' : 'Bulk Import (CSV)'}
                              <input type="file" accept=".csv" className="hidden" onChange={handleBulkUpload} disabled={uploading} />
                          </label>
                          <button
                            onClick={handleCreate}
                            className="flex items-center justify-center gap-2 bg-brand-primary text-white px-4 py-2 rounded-lg hover:bg-brand-dark transition-colors text-sm font-medium whitespace-nowrap"
                        >
                            <PlusIcon className="w-4 h-4" />
                            New User
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="p-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">User</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm uppercase tracking-wider hidden md:table-cell">Role</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm uppercase tracking-wider hidden md:table-cell">Office</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm uppercase tracking-wider hidden sm:table-cell">Status</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm uppercase tracking-wider hidden lg:table-cell">Location</th>
                            <th className="p-4 font-semibold text-gray-600 text-sm uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredUsers.map(user => (
                            <tr key={user.email} className="hover:bg-blue-50/30 transition-colors">
                                <td className="p-4 flex items-center gap-3">
                                    <img src={user.avatar || '/aetheria_logo.png'} alt="" className="w-10 h-10 rounded-full border border-gray-200" />
                                    <div>
                                        <div className="font-medium text-gray-900">{user.name}</div>
                                        <div className="text-xs text-gray-500">{user.email} {user.company && `• ${user.company}`}</div>
                                        {console.log('Rendering User:', user.email, 'Phone:', user.phone)}
                                        {user.phone && (
                                            <div className="text-xs text-blue-600 font-medium mt-0.5 flex items-center gap-1">
                                                <span>📱</span> {user.phone}
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td className="p-4 hidden md:table-cell">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium 
                    ${['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(user.role) ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}
                  `}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="p-4 hidden md:table-cell text-sm text-gray-600">
                                    {user.office || <span className="text-gray-400 italic">None</span>}
                                </td>
                                <td className="p-4 hidden sm:table-cell">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium 
                    ${user.approvalStatus === 'Approved' ? 'bg-green-100 text-green-800' :
                                            user.approvalStatus === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}
                  `}>
                                        {user.approvalStatus || 'Approved'}
                                    </span>
                                </td>
                                <td className="p-4 hidden lg:table-cell">
                                    <button
                                        onClick={() => handleViewLocation(user)}
                                        className="flex items-center gap-1 text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 transition-colors"
                                    >
                                        📍 View Map
                                    </button>
                                </td>
                                <td className="p-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        {activeTab === 'Pending' ? (
                                            <>
                                                <button onClick={() => onApproveUser(user.email, 'Approved')} className="text-green-600 hover:bg-green-50 p-2 rounded-lg" title="Approve">
                                                    <CheckIcon />
                                                </button>
                                                <button onClick={() => onApproveUser(user.email, 'Rejected')} className="text-red-600 hover:bg-red-50 p-2 rounded-lg" title="Reject">
                                                    <CloseIcon />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button onClick={() => handleAction(user, 'Edit')} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg" title="Edit">
                                                    <EditIcon />
                                                </button>
                                                <button onClick={() => handleGrantEmergencyAccess(user)} className="text-purple-600 hover:bg-purple-50 p-2 rounded-lg" title="Grant Emergency Access">
                                                    <ShieldIcon />
                                                </button>
                                                {/* Show Revoke if active (or just show it always alongside/conditionally) - checking if expires_at is future */}
                                                {(user.emergency_access_expires_at && new Date(user.emergency_access_expires_at) > new Date()) && (
                                                    <button onClick={() => handleRevokeEmergencyAccess(user)} className="text-red-600 hover:bg-red-50 p-2 rounded-lg" title="Revoke Emergency Access">
                                                        <ShieldIcon /> {/* Reusing ShieldIcon, but Red implies 'Security Off' or 'Stop Access' */}
                                                    </button>
                                                )}
                                                <button onClick={() => handleAction(user, 'ResetPassword')} className="text-orange-600 hover:bg-orange-50 p-2 rounded-lg" title="Reset Password">
                                                    <LockIcon />
                                                </button>
                                                <button onClick={() => handleAction(user, 'FaceSetup')} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg" title="Setup Face Registration">
                                                    <UserIcon />
                                                </button>
                                                <button 
                                                    onClick={() => onDeleteUser(user)} 
                                                    disabled={currentUser && ['Company Admin', 'Site Admin', 'Site Manager', 'HR'].includes(currentUser.role) && ['Super Admin', 'Master Admin'].includes(user.role)}
                                                    className="text-red-600 hover:bg-red-50 p-2 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed" title="Delete User">
                                                    <DeleteIcon />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {modalMode && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className={`bg-white rounded-2xl shadow-xl w-full p-6 animate-scale-in flex flex-col max-h-[90vh] ${modalMode === 'ViewLocation' ? 'max-w-2xl' : 'max-w-md'}`}>
                        <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                            <h3 className="text-xl font-bold text-gray-800">
                                {modalMode === 'ResetPassword' ? 'Reset Password' :
                                    modalMode === 'Create' ? 'Create User' :
                                        modalMode === 'FaceSetup' ? `Setup Face: ${selectedUser?.name}` :
                                        modalMode === 'ViewLocation' ? `Location: ${selectedUser?.name}` : 'Edit User'}
                            </h3>
                            <button onClick={() => setModalMode(null)} className="text-gray-400 hover:text-gray-600">
                                <CloseIcon />
                            </button>
                        </div>

                        {modalMode === 'ViewLocation' && selectedUser ? (
                            <div className="h-[500px] w-full rounded-xl overflow-hidden border">
                                <LocationTimeLapse userEmail={selectedUser.email} userName={selectedUser.name} />
                            </div>
                        ) : modalMode === 'FaceSetup' && selectedUser ? (
                            <div className="flex-1 w-full relative min-h-[400px]">
                                <FaceRegistration
                                    userId={selectedUser.email}
                                    onComplete={async (descriptor) => {
                                        setSuccessMsg('Face registered successfully.');
                                        setModalMode(null);
                                    }}
                                />
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-1">
                                {modalMode !== 'ResetPassword' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                            <input
                                                type="email"
                                                required
                                                disabled={modalMode === 'Edit'}
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none disabled:bg-gray-100"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                            <input
                                                type="text"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                                placeholder="+91 9999999999"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                            <select
                                                value={formData.role}
                                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                            >
                                                {getVisibleRoles().map(r => <option key={r} value={r}>{r}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Team</label>
                                            <select
                                                value={formData.team}
                                                onChange={(e) => setFormData({ ...formData, team: e.target.value })}
                                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                            >
                                                <option value="">Select Team...</option>
                                                {teams.map(t => <option key={t} value={t}>{t}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Weekly Holidays</label>
                                            <div className="flex flex-wrap gap-2">
                                                {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                                                    <label key={day} className="flex items-center space-x-1 border border-gray-200 px-2 py-1 rounded-md text-sm cursor-pointer hover:bg-gray-50">
                                                        <input 
                                                            type="checkbox" 
                                                            checked={formData.weekly_offs.includes(day)}
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    setFormData({ ...formData, weekly_offs: [...formData.weekly_offs, day] });
                                                                } else {
                                                                    setFormData({ ...formData, weekly_offs: formData.weekly_offs.filter(d => d !== day) });
                                                                }
                                                            }}
                                                        />
                                                        <span>{day.substring(0, 3)}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Office (Work) Location</label>
                                            <select
                                                value={formData.office}
                                                onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                                                disabled={currentUser && !['Super Admin', 'Master Admin', 'Company Admin', 'Admin', 'HR'].includes(currentUser.role)}
                                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none disabled:bg-gray-100"
                                            >
                                                <option value="">Select Office...</option>
                                                {locations?.map((l: any) => {
                                                    const locName = typeof l === 'string' ? l : l.name;
                                                    return <option key={locName} value={locName}>{locName}</option>;
                                                })}
                                            </select>
                                        </div>
                                        <div className="md:col-span-2 flex items-center mt-2">
                                            <input
                                                type="checkbox"
                                                id="is_remote"
                                                checked={formData.is_remote}
                                                onChange={(e) => setFormData({ ...formData, is_remote: e.target.checked })}
                                                className="w-4 h-4 text-[#004F8F] border-gray-300 rounded focus:ring-[#004F8F]"
                                            />
                                            <label htmlFor="is_remote" className="ml-2 block text-sm font-medium text-gray-700">
                                                Is Remote / Construction User?
                                            </label>
                                        </div>
                                        {formData.is_remote && (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Attendance Location</label>
                                                <select
                                                    value={formData.attendance_location}
                                                    onChange={(e) => setFormData({ ...formData, attendance_location: e.target.value })}
                                                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                                >
                                                    <option value="">Select Location...</option>
                                                    {locations?.map((l: any) => {
                                                        const locName = typeof l === 'string' ? l : l.name;
                                                        return <option key={locName} value={locName}>{locName}</option>;
                                                    })}
                                                </select>
                                            </div>
                                        )}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                                            <input
                                                type="text"
                                                value={formData.company}
                                                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                                placeholder="e.g. Aetheria"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Salary (₹)</label>
                                            <input
                                                type="number"
                                                value={formData.salary}
                                                onChange={(e) => setFormData({ ...formData, salary: parseFloat(e.target.value) })}
                                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                                placeholder="e.g. 50000"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Shift</label>
                                            <select
                                                value={formData.shift_id || ''}
                                                onChange={(e) => setFormData({ ...formData, shift_id: e.target.value })}
                                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                            >
                                                <option value="">Select Shift...</option>
                                                {shifts?.map((s: any) => <option key={s.id} value={s.id}>{s.name} ({s.start_time} - {s.end_time})</option>)}
                                            </select>
                                        </div>
                                    </>
                                )}

                                {(modalMode === 'ResetPassword' || modalMode === 'Create') && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            {modalMode === 'Create' ? 'Password' : 'New Password'}
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none font-mono"
                                        />
                                    </div>
                                )}

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setModalMode(null)}
                                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={modalMode === 'ResetPassword' ? !formData.password || formData.password.length < 6 : !formData.name} // Basic validation
                                        className="px-6 py-2 bg-[#004F8F] text-white rounded-lg font-medium hover:bg-blue-800 shadow-md disabled:bg-blue-300"
                                    >
                                        {modalMode === 'ResetPassword' ? 'Update Password' : 'Save User'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div >
                </div >
            )}
        </div >
    );
};

export default UserManagement;
