import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { DocumentIcon, UserIcon, ClockIcon } from './Icons';

interface AuditLog {
    id: string;
    user_id: string;
    action: string;
    details: any;
    timestamp: string;
}

interface AuditLogViewerProps {
    currentUser: any;
    employees?: any[];
}

const AuditLogViewer: React.FC<AuditLogViewerProps> = ({ currentUser, employees = [] }) => {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const adminRoles = ['Super Admin', 'Master Admin', 'Admin', 'Company Admin'];
            const isAdmin = adminRoles.includes(currentUser.role);
            
            const filters = [];
            if (!isAdmin) {
                filters.push({ column: 'user_id', operator: 'eq', value: currentUser.id || currentUser.email });
            }

            const res = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    table: 'audit_logs',
                    action: 'select',
                    filters: filters,
                    order: { column: 'timestamp', ascending: false },
                    limit: 100
                })
            });

            if (res.ok) {
                const data = await res.json();
                if (data.data) {
                    setLogs(data.data);
                    setLoading(false);
                    return;
                }
            }
            throw new Error("Failed to fetch from API");
        } catch (error) {
            console.error('Error fetching audit logs, falling back to local mock:', error);
            const localLogs = JSON.parse(localStorage.getItem('mock_audit_logs') || '[]');
            setLogs(localLogs);
        }
        setLoading(false);
    };

    const getEmployeeName = (userId: string) => {
        const emp = employees.find(e => e.id === userId || e.email === userId);
        return emp ? `${emp.first_name} ${emp.last_name}` : userId;
    };

    const formatDetails = (details: any) => {
        if (!details) return '-';
        if (typeof details === 'string') return details;
        return JSON.stringify(details, null, 2);
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <DocumentIcon className="w-6 h-6" /> Audit Logs
                </h1>
                <button
                    onClick={fetchLogs}
                    className="text-[#004F8F] hover:underline text-sm font-medium"
                >
                    Refresh
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 font-medium border-b">
                            <tr>
                                <th className="p-3">Timestamp</th>
                                <th className="p-3">User</th>
                                <th className="p-3">Action</th>
                                <th className="p-3">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="p-8 text-center text-gray-500">Loading logs...</td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="p-8 text-center text-gray-500">No logs found.</td>
                                </tr>
                            ) : (
                                logs.map(log => (
                                    <tr key={log.id} className="hover:bg-gray-50">
                                        <td className="p-3 text-gray-600 text-sm whitespace-nowrap">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </td>
                                        <td className="p-3 text-gray-700 flex items-center gap-2">
                                            <UserIcon className="w-4 h-4 text-gray-400" />
                                            {getEmployeeName(log.user_id)}
                                        </td>
                                        <td className="p-3 font-medium text-gray-900">{log.action}</td>
                                        <td className="p-3 text-gray-600 text-sm font-mono max-w-md truncate">
                                            {formatDetails(log.details)}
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

export default AuditLogViewer;
