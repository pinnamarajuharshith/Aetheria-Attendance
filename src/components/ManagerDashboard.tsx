import React, { useEffect, useState } from 'react';
import { UserProfile, AttendanceSession } from '../types';
import { supabase } from '../supabaseClient';
import { QuickAttendanceWidget } from './QuickAttendanceWidget';


interface ManagerDashboardProps {
    currentUser: UserProfile;
    onNavigate?: (view: string) => void;
}

const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ currentUser, onNavigate }) => {
    const [teamMembers, setTeamMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTeam = async () => {
            if (!currentUser.office_location) return;

            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('company', currentUser.company)
                .eq('office_location', currentUser.office_location)
                .neq('email', currentUser.email); // Exclude self

            if (data) setTeamMembers(data);
            setLoading(false);
        };

        fetchTeam();
    }, [currentUser]);

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Manager Dashboard
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Location: <span className="font-semibold text-brand-primary">{currentUser.office_location || (currentUser as any).office || 'Not Assigned'}</span>
                    </p>
                </div>
            </div>

            {/* Quick Attendance & Live Location Tracking Widget */}
            <QuickAttendanceWidget currentUser={currentUser} onNavigate={onNavigate} />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 font-medium">Total Staff</h3>
                    <p className="text-3xl font-bold mt-2 text-gray-900">{teamMembers.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 font-medium">Present Today</h3>
                    <p className="text-3xl font-bold mt-2 text-green-600">--</p>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-500 font-medium">On Leave</h3>
                    <p className="text-3xl font-bold mt-2 text-amber-600">--</p>
                </div>
            </div>

            {/* Team List */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <h2 className="font-bold text-gray-800">My Team ({currentUser.office_location})</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 text-sm uppercase">
                            <tr>
                                <th className="px-6 py-4">Employee</th>
                                <th className="px-6 py-4">Role</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={4} className="p-6 text-center text-gray-500">Loading team...</td></tr>
                            ) : teamMembers.length === 0 ? (
                                <tr><td colSpan={4} className="p-6 text-center text-gray-500">No team members found in this location.</td></tr>
                            ) : (
                                teamMembers.map(member => (
                                    <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-brand-primary text-white flex items-center justify-center font-bold">
                                                    {member.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900">{member.name}</p>
                                                    <p className="text-xs text-gray-500">{member.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{member.role}</td>
                                        <td className="px-6 py-4">
                                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs border border-gray-200">
                                                Unknown
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button className="text-brand-primary hover:text-brand-dark text-sm font-medium">View</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManagerDashboard;
