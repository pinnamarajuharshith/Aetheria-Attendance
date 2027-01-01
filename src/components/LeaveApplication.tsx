import React, { useState, useEffect } from 'react';
import { LeaveRequest } from '../types';
import { LeaveIcon, CheckIcon, CloseIcon } from './Icons';
import { supabase } from '../supabaseClient';

interface LeaveApplicationProps {
    userName: string;
    leaves: LeaveRequest[];
    onApply: (leave: LeaveRequest) => void;
}

interface LeaveBalance {
    sick_leave: number;
    casual_leave: number;
    earned_leave: number;
}

const LeaveApplication: React.FC<LeaveApplicationProps> = ({ userName, leaves, onApply }) => {
    const [type, setType] = useState<'Sick' | 'Casual' | 'Earned'>('Sick');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [balances, setBalances] = useState<LeaveBalance>({ sick_leave: 0, casual_leave: 0, earned_leave: 0 });
    const [loading, setLoading] = useState(true);

    const myLeaves = leaves.filter(l => l.employee_name === userName);

    useEffect(() => {
        fetchBalances();
    }, []);

    const fetchBalances = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data, error } = await supabase
                .from('leave_balances')
                .select('*')
                .eq('user_id', user.id)
                .single();

            if (data) {
                setBalances(data);
            } else if (!error) {
                // If no record exists, create one with defaults (handled by DB default, but we insert here to be safe)
                const { data: newData } = await supabase
                    .from('leave_balances')
                    .insert([{ user_id: user.id }])
                    .select()
                    .single();
                if (newData) setBalances(newData);
            }
        }
        setLoading(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Calculate days
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

        const newLeave: LeaveRequest = {
            id: `temp_${Math.random().toString(36).substr(2, 9)}`,
            employee_name: userName,
            type,
            start_date: startDate,
            end_date: endDate,
            status: 'Pending'
        };
        onApply(newLeave);
        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            setReason('');
            setStartDate('');
            setEndDate('');
        }, 3000);
    };

    return (
        <div className="p-6 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Application Form */}
            <div className="bg-white rounded-2xl shadow-lg p-8 h-fit">
                <div className="flex items-center gap-3 mb-6 text-[#004F8F]">
                    <LeaveIcon />
                    <h1 className="text-2xl font-bold">Apply for Leave</h1>
                </div>

                {/* Balance Cards */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-red-50 p-4 rounded-xl text-center border border-red-100">
                        <div className="text-2xl font-bold text-red-600">{balances.sick_leave}</div>
                        <div className="text-xs text-red-400 font-medium uppercase">Sick</div>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-xl text-center border border-blue-100">
                        <div className="text-2xl font-bold text-blue-600">{balances.casual_leave}</div>
                        <div className="text-xs text-blue-400 font-medium uppercase">Casual</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-xl text-center border border-green-100">
                        <div className="text-2xl font-bold text-green-600">{balances.earned_leave}</div>
                        <div className="text-xs text-green-400 font-medium uppercase">Earned</div>
                    </div>
                </div>

                {submitted ? (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-8 text-center animate-fade-in">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckIcon />
                        </div>
                        <h3 className="text-xl font-bold text-green-800 mb-2">Application Submitted!</h3>
                        <p className="text-green-600">Your leave request has been sent to your manager for approval.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Leave Type</label>
                            <div className="grid grid-cols-3 gap-4">
                                {['Sick', 'Casual', 'Earned'].map((t) => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setType(t as any)}
                                        className={`py-3 px-4 rounded-xl border-2 font-medium transition-all
                      ${type === t ? 'border-[#004F8F] bg-blue-50 text-[#004F8F]' : 'border-gray-200 hover:border-gray-300 text-gray-600'}
                    `}
                                    >
                                        {t} Leave
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                                <input
                                    type="date"
                                    required
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#004F8F] focus:border-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                                <input
                                    type="date"
                                    required
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#004F8F] focus:border-[#004F8F] outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Reason (Optional)</label>
                            <textarea
                                rows={3}
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Why are you taking leave?"
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#004F8F] focus:border-[#004F8F] outline-none resize-none"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-[#004F8F] text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-800 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            Submit Application
                        </button>
                    </form>
                )}
            </div>

            {/* Leave History */}
            <div className="bg-white rounded-2xl shadow-lg p-8 h-fit">
                <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <span>📅</span> Leave History
                </h2>

                <div className="space-y-4">
                    {myLeaves.length === 0 ? (
                        <div className="text-center text-gray-400 py-10">
                            No leave history found.
                        </div>
                    ) : (
                        myLeaves.map(leave => (
                            <div key={leave.id} className="border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow bg-gray-50">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <span className="font-bold text-gray-800">{leave.type} Leave</span>
                                        <div className="text-xs text-gray-500 mt-1">
                                            {new Date(leave.start_date).toLocaleDateString()} - {new Date(leave.end_date).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold
                    ${leave.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                            leave.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}
                  `}>
                                        {leave.status}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default LeaveApplication;
