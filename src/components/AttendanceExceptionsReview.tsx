import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { UserProfile, Shift } from '../types';

interface ExceptionRecord {
    id: string;
    user_id: string;
    date: string;
    status: string;
    notes: string;
    user?: UserProfile;
    reason?: string;
}

interface AttendanceExceptionsReviewProps {
    currentUser: UserProfile;
    attendanceSessions: any[];
    employees: UserProfile[];
    shifts: Shift[];
}

const AttendanceExceptionsReview: React.FC<AttendanceExceptionsReviewProps> = ({ currentUser, attendanceSessions, employees, shifts }) => {
    const [flaggedRecords, setFlaggedRecords] = useState<ExceptionRecord[]>([]);
    const [absentUsers, setAbsentUsers] = useState<any[]>([]);
    const [actionModal, setActionModal] = useState<{ id?: string, userEmail: string, type: 'flag' | 'absent', date: string } | null>(null);
    const [selectedAction, setSelectedAction] = useState<string>('Approve as Full Day');

    useEffect(() => {
        fetchData();
    }, [attendanceSessions, employees, shifts]);

    const fetchData = () => {
        const flagged: ExceptionRecord[] = [];
        
        // Find violations: "Pending Approval" (Out of bounds/client visit) or "Half Day" with Mock Location notes
        attendanceSessions?.forEach(session => {
            if (session.status === 'Pending Approval' || (session.status === 'Half Day' && session.notes?.includes('System Flag'))) {
                const user = employees.find(u => u.email === session.user_id);
                let reason = session.notes || '';
                
                // Also parse check_in_location for legacy reason format if needed
                if (!reason && session.check_in_location) {
                    try {
                        const loc = JSON.parse(session.check_in_location);
                        if (loc.reason) reason = 'Out of Bounds Reason: ' + loc.reason;
                    } catch(e) {}
                }

                flagged.push({
                    id: session.id,
                    user_id: session.user_id,
                    date: session.date,
                    status: session.status,
                    notes: session.notes,
                    reason,
                    user
                });
            }
        });
        setFlaggedRecords(flagged);

        // Find Absentees for today
        const todayStr = new Date().toISOString().split('T')[0];
        const presentEmails = new Set(attendanceSessions?.filter(s => s.date === todayStr).map(s => s.user_id) || []);
        
        const absent: any[] = [];
        employees.forEach(user => {
            if (!presentEmails.has(user.email)) {
                absent.push({ user, shift: shifts[0] || { name: 'Standard', start_time: '09:00', end_time: '18:00' } });
            }
        });
        setAbsentUsers(absent);
    };

    const handleActionSubmit = async () => {
        if (!actionModal) return;
        const { id, userEmail, type, date } = actionModal;

        try {
            if (type === 'flag' && id) {
                let newStatus = selectedAction;
                if (selectedAction === 'Approve as Full Day') newStatus = 'Present';

                await supabase
                    .from('attendance_sessions')
                    .update({ status: newStatus, notes: `Resolved by ${currentUser.name}: ${newStatus}` })
                    .eq('id', id);
                    
                alert('Violation resolved successfully!');
            } else if (type === 'absent') {
                await supabase
                    .from('attendance_sessions')
                    .insert([{
                        user_id: userEmail,
                        date,
                        status: selectedAction,
                        notes: `Manually marked by ${currentUser.name}`
                    }]);
                alert('Absence recorded successfully!');
            }
            
            setActionModal(null);
            // In a real app, you would trigger a re-fetch here. The parent component usually listens to real-time updates.
        } catch (error: any) {
            alert('Failed to apply action: ' + error.message);
        }
    };

    return (
        <div className="space-y-6 max-w-6xl mx-auto pb-12">
            <h2 className="text-2xl font-bold text-[#004F8F]">Violations & Approvals</h2>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-red-50 p-4 border-b border-red-100 flex justify-between items-center">
                    <h3 className="font-bold text-red-800 flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        Pending Violations & Client Visits
                    </h3>
                    <span className="bg-white text-red-600 text-xs font-bold px-2 py-1 rounded-full border border-red-200">
                        {flaggedRecords.length}
                    </span>
                </div>
                
                {flaggedRecords.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">No pending violations or exceptions to review.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="p-4 font-semibold text-gray-700">Employee</th>
                                    <th className="p-4 font-semibold text-gray-700">Date</th>
                                    <th className="p-4 font-semibold text-gray-700">Current Status</th>
                                    <th className="p-4 font-semibold text-gray-700">Reason / Notes</th>
                                    <th className="p-4 font-semibold text-gray-700 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {flaggedRecords.map(record => (
                                    <tr key={record.id} className="hover:bg-gray-50/50">
                                        <td className="p-4">
                                            <div className="font-medium text-gray-900">{record.user?.name || record.user_id}</div>
                                        </td>
                                        <td className="p-4 text-gray-600">{record.date}</td>
                                        <td className="p-4">
                                            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-bold">{record.status}</span>
                                        </td>
                                        <td className="p-4">
                                            <div className="bg-red-50 text-red-800 p-2 rounded border border-red-100 text-xs">
                                                {record.reason}
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button 
                                                onClick={() => setActionModal({ id: record.id, userEmail: record.user_id, type: 'flag', date: record.date })}
                                                className="text-white bg-[#004F8F] px-4 py-2 rounded-lg hover:bg-blue-800 font-medium text-xs transition-colors"
                                            >
                                                Resolve
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Missing Check-ins */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-orange-50 p-4 border-b border-orange-100 flex justify-between items-center">
                    <h3 className="font-bold text-orange-800">
                        Absent (Missing Check-ins Today)
                    </h3>
                    <span className="bg-white text-orange-600 text-xs font-bold px-2 py-1 rounded-full border border-orange-200">
                        {absentUsers.length}
                    </span>
                </div>
                {absentUsers.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">All scheduled employees have checked in today!</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 bg-gray-50/50">
                        {absentUsers.map((item, idx) => (
                            <div key={idx} className="bg-white border rounded-xl p-4 shadow-sm flex flex-col justify-between">
                                <div>
                                    <div className="font-bold text-gray-900">{item.user.name}</div>
                                    <div className="text-xs text-gray-500 mb-4">{item.user.email}</div>
                                </div>
                                <button 
                                    onClick={() => setActionModal({ userEmail: item.user.email, type: 'absent', date: new Date().toISOString().split('T')[0] })}
                                    className="w-full py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-sm font-medium border transition-colors"
                                >
                                    Mark Leave
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Action Modal */}
            {actionModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">Resolve Exception</h3>
                            <button onClick={() => setActionModal(null)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>
                        <p className="text-sm text-gray-600 mb-4">
                            Select the appropriate status for <strong>{employees.find(u => u.email === actionModal.userEmail)?.name}</strong> for {actionModal.date}.
                        </p>
                        
                        <div className="space-y-2 mb-6">
                            <label className={`block p-3 rounded-lg border cursor-pointer transition-colors ${selectedAction === 'Approve as Full Day' ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'hover:bg-gray-50'}`}>
                                    <div className="flex items-center gap-3">
                                        <input type="radio" name="action" value="Approve as Full Day" checked={selectedAction === 'Approve as Full Day'} onChange={(e) => setSelectedAction(e.target.value)} className="w-4 h-4 text-blue-600" />
                                        <span className="font-medium">Approve as Full Day</span>
                                    </div>
                                </label>
                            <label className={`block p-3 rounded-lg border cursor-pointer transition-colors ${selectedAction === 'Half Day' ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'hover:bg-gray-50'}`}>
                                <div className="flex items-center gap-3">
                                    <input type="radio" name="action" value="Half Day" checked={selectedAction === 'Half Day'} onChange={(e) => setSelectedAction(e.target.value)} className="w-4 h-4 text-blue-600" />
                                    <span className="font-medium">Mark as Half Day</span>
                                </div>
                            </label>
                            <label className={`block p-3 rounded-lg border cursor-pointer transition-colors ${selectedAction === 'Absent' ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'hover:bg-gray-50'}`}>
                                <div className="flex items-center gap-3">
                                    <input type="radio" name="action" value="Absent" checked={selectedAction === 'Absent'} onChange={(e) => setSelectedAction(e.target.value)} className="w-4 h-4 text-blue-600" />
                                    <span className="font-medium text-red-600">Reject & Mark as Absent</span>
                                </div>
                            </label>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button onClick={() => setActionModal(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium">Cancel</button>
                            <button onClick={handleActionSubmit} className="px-4 py-2 bg-[#004F8F] hover:bg-blue-800 text-white rounded-lg font-medium">Confirm & Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceExceptionsReview;
