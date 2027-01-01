import React, { useState } from 'react';
import { DeleteIcon, PlusIcon, ShieldIcon } from './Icons';

interface RoleManagementProps {
    currentUser: any;
    roles: any[];
    onSaveRole: (role: any) => void;
    onDeleteRole: (roleName: string) => void;
}

const RoleManagement: React.FC<RoleManagementProps> = ({ currentUser, roles, onSaveRole, onDeleteRole }) => {
    const [newRole, setNewRole] = useState('');

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newRole.trim()) return;
        onSaveRole({ name: newRole.trim() });
        setNewRole('');
    };

    const handleDelete = (name: string) => {
        if (['Super Admin', 'Master Admin', 'Company Admin', 'Employee', 'Admin', 'CEO', 'HR', 'Manager'].includes(name)) {
            alert('Cannot delete system default roles.');
            return;
        }
        if (confirm(`Are you sure you want to delete the role: ${name}?`)) {
            onDeleteRole(name);
        }
    };

    return (
        <div className="p-6 h-full flex flex-col bg-gray-50">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <ShieldIcon /> Role Management
                </h2>
                <p className="text-sm text-gray-500 mt-1">Create and manage custom access roles for your organization.</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1 flex flex-col md:flex-row">
                
                {/* Create Role Form */}
                <div className="w-full md:w-1/3 p-6 border-b md:border-b-0 md:border-r border-gray-200 bg-gray-50/50">
                    <h3 className="font-semibold text-gray-700 mb-4">Create New Role</h3>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Role Name</label>
                            <input 
                                type="text"
                                value={newRole}
                                onChange={(e) => setNewRole(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                placeholder="e.g. HR Manager"
                                required
                            />
                        </div>
                        <button 
                            type="submit"
                            className="w-full flex justify-center items-center gap-2 bg-[#004F8F] hover:bg-[#003B6B] text-white py-2 rounded-lg transition-colors font-medium"
                        >
                            <PlusIcon className="w-4 h-4" /> Create Role
                        </button>
                    </form>
                </div>

                {/* Role List */}
                <div className="w-full md:w-2/3 p-6 overflow-y-auto">
                    <h3 className="font-semibold text-gray-700 mb-4">Existing Roles</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {roles.filter(r => {
                            const rName = r.name || r;
                            // Hide higher-tier roles from lower-tier admins
                            if (currentUser.role === 'Company Admin' && ['Super Admin', 'Master Admin'].includes(rName)) return false;
                            if (currentUser.role === 'Admin' && ['Super Admin', 'Master Admin', 'Company Admin'].includes(rName)) return false;
                            return true;
                        }).map(r => (
                            <div key={r.name || r} className="flex justify-between items-center p-4 rounded-lg border border-gray-200 hover:border-gray-300 bg-white transition-colors">
                                <span className="font-medium text-gray-800">{r.name || r}</span>
                                {!['Super Admin', 'Master Admin', 'Company Admin', 'Employee', 'Admin', 'CEO', 'HR', 'Manager'].includes(r.name || r) && (
                                    <button 
                                        onClick={() => handleDelete(r.name || r)}
                                        className="text-red-500 hover:bg-red-50 p-2 rounded-md transition-colors"
                                        title="Delete Role"
                                    >
                                        <DeleteIcon />
                                    </button>
                                )}
                            </div>
                        ))}
                        {roles.length === 0 && <span className="text-gray-500 text-sm">No roles found.</span>}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default RoleManagement;
