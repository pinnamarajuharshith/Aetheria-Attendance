import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { UserProfile } from '../types';

interface AttendanceCorrectionProps {
    user: UserProfile;
}

interface CorrectionRequest {
    id: string;
    date: string;
    original_check_in: string;
    original_check_out: string;
    requested_check_in: string;
    requested_check_out: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    admin_remarks?: string;
}

const AttendanceCorrection: React.FC<AttendanceCorrectionProps> = ({ user }) => {
    const [requests, setRequests] = useState<CorrectionRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showForm, setShowForm] = useState(false);

    // Form State
    const [date, setDate] = useState('');
    const [reqCheckIn, setReqCheckIn] = useState('');
    const [reqCheckOut, setReqCheckOut] = useState('');
    const [reason, setReason] = useState('');

    useEffect(() => {
        fetchRequests();
    }, [user.email]);

    const fetchRequests = async () => {
        try {
            const { data, error } = await supabase
                .from('attendance_corrections')
                .select('*')
                .eq('user_id', user.email)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setRequests(data || []);
        } catch (error) {
            console.error('Error fetching corrections:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            // Combine date with times
            const checkInDateTime = new Date(`${date}T${reqCheckIn}`).toISOString();
            const checkOutDateTime = reqCheckOut ? new Date(`${date}T${reqCheckOut}`).toISOString() : null;

            const { error } = await supabase
                .from('attendance_corrections')
                .insert([
                    {
                        user_id: user.email,
                        date: date,
                        requested_check_in: checkInDateTime,
                        requested_check_out: checkOutDateTime,
                        reason: reason,
                        status: 'Pending'
                    }
                ]);

            if (error) throw error;

            alert('Request submitted successfully!');
            setShowForm(false);
            fetchRequests();
            // Reset form
            setDate('');
            setReqCheckIn('');
            setReqCheckOut('');
            setReason('');

        } catch (error: any) {
            alert('Error submitting request: ' + error.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Attendance Correction</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-[#004F8F] text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors"
                >
                    {showForm ? 'Cancel Request' : 'New Request'}
                </button>
            </div>

            {showForm && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8 animate-fade-in">
                    <h3 className="text-lg font-semibold mb-4">Submit Correction Request</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input
                                    type="date"
                                    required
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Correct Check-In Time</label>
                                <input
                                    type="time"
                                    required
                                    value={reqCheckIn}
                                    onChange={(e) => setReqCheckIn(e.target.value)}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Correct Check-Out Time</label>
                                <input
                                    type="time"
                                    value={reqCheckOut}
                                    onChange={(e) => setReqCheckOut(e.target.value)}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                            <textarea
                                required
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="e.g., Forgot to check out, System error..."
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24"
                            />
                        </div>
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                            >
                                {submitting ? 'Submitting...' : 'Submit Request'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50">
                    <h3 className="font-semibold text-gray-700">My Requests</h3>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-gray-500">Loading requests...</div>
                ) : requests.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">No correction requests found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500 uppercase font-medium">
                                <tr>
                                    <th className="px-6 py-3">Date</th>
                                    <th className="px-6 py-3">Requested Time</th>
                                    <th className="px-6 py-3">Reason</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Remarks</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {requests.map((req) => (
                                    <tr key={req.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium">{new Date(req.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4">
                                            <div>In: {new Date(req.requested_check_in).toLocaleTimeString()}</div>
                                            {req.requested_check_out && (
                                                <div className="text-gray-500">Out: {new Date(req.requested_check_out).toLocaleTimeString()}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 max-w-xs truncate" title={req.reason}>{req.reason}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${req.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                    req.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                        'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {req.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">{req.admin_remarks || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AttendanceCorrection;
