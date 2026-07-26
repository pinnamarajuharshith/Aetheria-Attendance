import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { CloseIcon, CheckIcon } from './Icons';

interface AttendanceExceptionsReviewProps {
    users: any[];
    shifts: any[];
}

const AttendanceExceptionsReview: React.FC<AttendanceExceptionsReviewProps> = ({ users, shifts }) => {
    const [flaggedRecords, setFlaggedRecords] = useState<any[]>([]);
    const [absentUsers, setAbsentUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionModal, setActionModal] = useState<{ userEmail: string, type: 'flag' | 'absent', date: string } | null>(null);
    const [selectedAction, setSelectedAction] = useState<string>('Half Day Leave');

    useEffect(() => {
        if (users.length > 0) {
            fetchExceptions();
        }
    }, [users.length]);

    const fetchExceptions = async () => {
        setLoading(true);
        const today = new Date().toISOString().split('T')[0];

        try {
            // 1. Fetch today's attendance sessions
            const { data: sessions, error } = await supabase
                .from('attendance_sessions')
                .select('*')
                .eq('date', today);

            if (error) throw error;

            const flagged: any[] = [];
            const presentEmails = new Set(sessions?.map(s => s.user_id) || []);
            
            // Analyze sessions for flags (e.g. check_in_location has reason)
            sessions?.forEach(session => {
                if (session.check_in_location) {
                    try {
                        const loc = JSON.parse(session.check_in_location);
                        if (loc.reason) {
                            const user = users.find(u => u.email === session.user_id);
                            flagged.push({
                                ...session,
                                user,
                                reason: loc.reason,
                                distance: loc.distance
                            });
                        }
                    } catch(e) {}
                }
            });
            setFlaggedRecords(flagged);

            // 2. Identify absentees (Users who have a shift today but didn't check in)
            const todayDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });
            const absent: any[] = [];
            
            users.forEach(user => {
                if (!presentEmails.has(user.email)) {
                    // Check if they have a shift and it's not their weekly off
                    const userShift = shifts.find(s => s.id === user.shift_id);
                    let isOff = false;
                    try {
                        const offs = typeof user.weekly_offs === 'string' ? JSON.parse(user.weekly_offs) : user.weekly_offs;
                        if (offs && offs.includes(todayDay)) isOff = true;
                    } catch(e) {}

                    if (userShift && !isOff) {
                        absent.push({ user, shift: userShift });
                    }
                }
            });
            
            setAbsentUsers(absent);

        } catch (error) {
            console.error('Error fetching exceptions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleActionSubmit = async () => {
        if (!actionModal) return;
        const { userEmail, type, date } = actionModal;

        try {
            if (type === 'flag') {
                if (selectedAction === 'Approved Remote') {
                    // Just update the status to Checked In, clearing the flag logic effectively 
                    // (we could also modify the json to remove the reason, but status update is safer)
                    await supabase
                        .from('attendance_sessions')
                        .update({ status: 'Checked In' })
                        .eq('user_id', userEmail)
                        .eq('date', date);
                } else {
                    // Treat as leave
                    await supabase
                        .from('attendance_sessions')
                        .update({ status: selectedAction })
                        .eq('user_id', userEmail)
                        .eq('date', date);
                }
            } else if (type === 'absent') {
                // Insert a new record for the absence
                await supabase
                    .from('attendance_sessions')
                    .insert([{
                        id: crypto.randomUUID(),
                        user_id: userEmail,
                        date: date,
                        status: selectedAction,
                        check_in_time: null,
                        check_out_time: null
                    }]);
            }

            setActionModal(null);
            fetchExceptions();
            alert('Action applied successfully.');
        } catch (error: any) {
            alert('Failed to apply action: ' + error.message);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Analyzing today's attendance data...</div>;
    }

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Daily Exceptions Review</h2>
                <p className="text-gray-600">Review flagged check-ins and absences for today ({new Date().toLocaleDateString()}).</p>
            </div>

            {/* Flagged Check-ins */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
                <div className="bg-red-50 p-4 border-b border-red-100 flex justify-between items-center">
                    <h3 className="font-bold text-red-800 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                        Flagged Check-ins (Out of Bounds)
                    </h3>
                    <span className="bg-white text-red-600 text-xs font-bold px-2 py-1 rounded-full border border-red-200">
                        {flaggedRecords.length}
                    </span>
                </div>
                {flaggedRecords.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">No flagged check-ins today.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500">
                                <tr>
                                    <th className="p-4 font-medium">Employee</th>
                                    <th className="p-4 font-medium">Time</th>
                                    <th className="p-4 font-medium">Reason Provided</th>
                                    <th className="p-4 font-medium text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {flaggedRecords.map((record, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50">
                                        <td className="p-4">
                                            <div className="font-medium text-gray-900">{record.user?.name || record.user_id}</div>
                                            <div className="text-xs text-gray-500">{record.user?.team} • {record.user?.office}</div>
                                        </td>
                                        <td className="p-4">{new Date(record.check_in_time).toLocaleTimeString()}</td>
                                        <td className="p-4">
                                            <div className="bg-yellow-50 text-yellow-800 p-2 rounded border border-yellow-100 text-xs">
                                                "{record.reason}"
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button 
                                                onClick={() => setActionModal({ userEmail: record.user_id, type: 'flag', date: record.date })}
                                                className="text-[#004F8F] bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 font-medium text-xs transition-colors"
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
                        Absent (Missing Check-ins)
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
                                    <div className="text-xs text-gray-500 mb-2">{item.user.email}</div>
                                    <div className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded inline-block mb-4">
                                        Shift: {item.shift.name} ({item.shift.start_time} - {item.shift.end_time})
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setActionModal({ userEmail: item.user.email, type: 'absent', date: new Date().toISOString().split('T')[0] })}
                                    className="w-full py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-sm font-medium border transition-colors"
                                >
                                    Mark Status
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
                            <button onClick={() => setActionModal(null)} className="text-gray-400 hover:text-gray-600"><CloseIcon /></button>
                        </div>
                        <p className="text-sm text-gray-600 mb-4">
                            Select the appropriate status for <strong>{users.find(u => u.email === actionModal.userEmail)?.name}</strong> for {actionModal.date}.
                        </p>
                        
                        <div className="space-y-2 mb-6">
                            {actionModal.type === 'flag' && (
                                <label className={`block p-3 rounded-lg border cursor-pointer transition-colors ${selectedAction === 'Approved Remote' ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'hover:bg-gray-50'}`}>
                                    <div className="flex items-center gap-3">
                                        <input type="radio" name="action" value="Approved Remote" checked={selectedAction === 'Approved Remote'} onChange={(e) => setSelectedAction(e.target.value)} className="w-4 h-4 text-blue-600" />
                                        <span className="font-medium">Approve Remote Check-in</span>
                                    </div>
                                </label>
                            )}
                            <label className={`block p-3 rounded-lg border cursor-pointer transition-colors ${selectedAction === 'Half Day Leave' ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'hover:bg-gray-50'}`}>
                                <div className="flex items-center gap-3">
                                    <input type="radio" name="action" value="Half Day Leave" checked={selectedAction === 'Half Day Leave'} onChange={(e) => setSelectedAction(e.target.value)} className="w-4 h-4 text-blue-600" />
                                    <span className="font-medium">Mark as Half Day Leave</span>
                                </div>
                            </label>
                            <label className={`block p-3 rounded-lg border cursor-pointer transition-colors ${selectedAction === 'Full Day Paid Leave' ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'hover:bg-gray-50'}`}>
                                <div className="flex items-center gap-3">
                                    <input type="radio" name="action" value="Full Day Paid Leave" checked={selectedAction === 'Full Day Paid Leave'} onChange={(e) => setSelectedAction(e.target.value)} className="w-4 h-4 text-blue-600" />
                                    <span className="font-medium">Mark as Full Day Paid Leave</span>
                                </div>
                            </label>
                            <label className={`block p-3 rounded-lg border cursor-pointer transition-colors ${selectedAction === 'Unpaid Leave' ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'hover:bg-gray-50'}`}>
                                <div className="flex items-center gap-3">
                                    <input type="radio" name="action" value="Unpaid Leave" checked={selectedAction === 'Unpaid Leave'} onChange={(e) => setSelectedAction(e.target.value)} className="w-4 h-4 text-blue-600" />
                                    <span className="font-medium text-red-600">Mark as Unpaid Leave</span>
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
