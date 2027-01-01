import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { UserProfile } from '../types';
import { MANAGERS } from '../constants';
import Tesseract from 'tesseract.js';

interface TravelClaimsProps {
    user: UserProfile;
    claims?: any[];
    fetchClaims?: any;
    employees?: any[];
}

interface Claim {
    id: string;
    date: string;
    description: string;
    amount: number;
    manager?: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    approved_amount: number;
    is_cleared: boolean;
    admin_remarks?: string;
    created_at: string;
}

const TravelClaims: React.FC<TravelClaimsProps> = ({ user, claims: externalClaims, fetchClaims: externalFetch, employees = [] }) => {
    const [claims, setClaims] = useState<Claim[]>(externalClaims || []);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showForm, setShowForm] = useState(false);

    // Form State
    const [date, setDate] = useState('');
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [manager, setManager] = useState('');
    const [selectedEmployeeEmail, setSelectedEmployeeEmail] = useState(user.email);
    const [selectedEmployeeName, setSelectedEmployeeName] = useState(user.name);

    // OCR State
    const [ocrProcessing, setOcrProcessing] = useState(false);

    useEffect(() => {
        fetchClaims();
    }, [user.email]);

    const isAdmin = ['Super Admin', 'Master Admin', 'Admin', 'Company Admin', 'Site Admin', 'HR'].includes(user.role);

    const fetchClaims = async () => {
        try {
            let query = supabase.from('claims').select('*').order('created_at', { ascending: false });
            if (!isAdmin) {
                query = query.eq('user_id', user.email);
            }
            const { data, error } = await query;

            if (error) throw error;
            setClaims(data || []);
        } catch (error) {
            console.error('Error fetching claims:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateClaimStatus = async (id: string, status: string, amount: number) => {
        try {
            setLoading(true);
            const { error } = await supabase
                .from('claims')
                .update({ status, approved_amount: amount })
                .eq('id', id);
            if (error) throw error;
            fetchClaims();
        } catch (error: any) {
            alert('Error updating claim: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleOCR = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setOcrProcessing(true);
        try {
            const { data: { text } } = await Tesseract.recognize(
                file,
                'eng',
                { logger: m => console.log(m) }
            );

            console.log('OCR Text:', text);

            // Simple Regex to extract data
            // 1. Find Date (YYYY-MM-DD or DD/MM/YYYY)
            const dateMatch = text.match(/(\d{4}-\d{2}-\d{2})|(\d{1,2}\/\d{1,2}\/\d{4})/);
            if (dateMatch) {
                let foundDate = dateMatch[0];
                // Convert DD/MM/YYYY to YYYY-MM-DD for input
                if (foundDate.includes('/')) {
                    const parts = foundDate.split('/');
                    if (parts.length === 3) {
                        foundDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
                    }
                }
                setDate(foundDate);
            }

            // 2. Find Amount (looks for numbers after $, £, ₹, or 'Total')
            const amountMatch = text.match(/(?:Total|Amount|₹|\$)\s*:?\s*([\d,]+\.?\d*)/i) || text.match(/(\d+\.\d{2})/);
            if (amountMatch) {
                setAmount(amountMatch[1].replace(/,/g, ''));
            }

            // 3. Set Description
            setDescription(`Scanned Receipt: ${file.name} (Auto-filled)`);

        } catch (err) {
            console.error('OCR Failed', err);
            alert('Could not read receipt. Please fill details manually.');
        } finally {
            setOcrProcessing(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const { error } = await supabase
                .from('claims')
                .insert([
                    {
                        user_id: selectedEmployeeEmail,
                        date: date,
                        description: description,
                        amount: parseFloat(amount),
                        manager: manager,
                        status: 'Pending',
                        employee_name: selectedEmployeeName
                    }
                ]);

            if (error) throw error;

            alert('Claim submitted successfully!');
            setShowForm(false);
            fetchClaims();
            // Reset form
            setDate('');
            setDescription('');
            setAmount('');
            setManager('');

        } catch (error: any) {
            alert('Error submitting claim: ' + error.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Travel Claims</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-[#004F8F] text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors"
                >
                    {showForm ? 'Cancel' : 'New Claim'}
                </button>
            </div>

            {showForm && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8 animate-fade-in">
                    <h3 className="text-lg font-semibold mb-4">Submit Travel Claim</h3>

                    {/* OCR Input */}
                    <div className="mb-6 p-4 border-2 border-dashed border-gray-300 rounded-lg text-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleOCR}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="flex flex-col items-center gap-2">
                            <span className="text-2xl">📸</span>
                            <span className="font-medium text-gray-600">
                                {ocrProcessing ? 'Scanning Receipt...' : 'Tap to Scan Receipt (Auto-fill)'}
                            </span>
                            {ocrProcessing && <div className="text-xs text-blue-500 animate-pulse">Processing...</div>}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {['Super Admin', 'Master Admin', 'Admin', 'Company Admin', 'Site Admin'].includes(user.role) && employees.length > 0 && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Employee (Admin Only)</label>
                                <select
                                    value={selectedEmployeeEmail}
                                    onChange={(e) => {
                                        setSelectedEmployeeEmail(e.target.value);
                                        const emp = employees.find(emp => emp.email === e.target.value);
                                        if (emp) setSelectedEmployeeName(emp.name);
                                    }}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white mb-4"
                                >
                                    <option value={user.email}>{user.name} (Myself)</option>
                                    {employees.filter(emp => emp.email !== user.email).map((emp, idx) => (
                                        <option key={idx} value={emp.email}>{emp.name} ({emp.email})</option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.01"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Approving Manager</label>
                            <select
                                required
                                value={manager}
                                onChange={(e) => setManager(e.target.value)}
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                            >
                                <option value="">Select Manager</option>
                                {MANAGERS.map(m => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea
                                required
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="e.g., Taxi fare to client site, Hotel stay..."
                                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24"
                            />
                        </div>
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                            >
                                {submitting ? 'Submitting...' : 'Submit Claim'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-100 bg-gray-50">
                    <h3 className="font-semibold text-gray-700">My Claims</h3>
                </div>

                {loading ? (
                    <div className="p-8 text-center text-gray-500">Loading claims...</div>
                ) : claims.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">No travel claims found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500 uppercase font-medium">
                                <tr>
                                    <th className="px-6 py-3">Date</th>
                                    {isAdmin && <th className="px-6 py-3">Employee</th>}
                                    <th className="px-6 py-3">Description</th>
                                    <th className="px-6 py-3">Manager</th>
                                    <th className="px-6 py-3">Amount</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Approved</th>
                                    <th className="px-6 py-3">Remarks</th>
                                    {isAdmin && <th className="px-6 py-3">Actions</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {claims.map((claim) => (
                                    <tr key={claim.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium">{new Date(claim.date).toLocaleDateString()}</td>
                                        {isAdmin && <td className="px-6 py-4">{claim.employee_name || claim.user_id}</td>}
                                        <td className="px-6 py-4 max-w-xs truncate" title={claim.description}>{claim.description}</td>
                                        <td className="px-6 py-4">{claim.manager || '-'}</td>
                                        <td className="px-6 py-4">₹{Number(claim.amount || 0).toFixed(2)}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${claim.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                claim.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {claim.status}
                                            </span>
                                            {claim.status === 'Approved' && (
                                                <div className="text-xs text-gray-500 mt-1">
                                                    {claim.is_cleared ? 'Paid (Cleared)' : 'Added to Payslip'}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            {claim.status === 'Approved' ? `₹${Number(claim.approved_amount || 0).toFixed(2)}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">{claim.admin_remarks || '-'}</td>
                                        {isAdmin && (
                                            <td className="px-6 py-4 flex flex-col gap-2">
                                                {claim.status === 'Pending' && (
                                                    <>
                                                        <button onClick={() => updateClaimStatus(claim.id, 'Approved', claim.amount)} className="text-green-600 font-medium hover:underline text-xs bg-green-50 px-2 py-1 rounded border border-green-200">Approve</button>
                                                        <button onClick={() => updateClaimStatus(claim.id, 'Rejected', 0)} className="text-red-600 font-medium hover:underline text-xs bg-red-50 px-2 py-1 rounded border border-red-200">Reject</button>
                                                    </>
                                                )}
                                            </td>
                                        )}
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

export default TravelClaims;

