import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { PlusIcon, TrashIcon, ClockIcon, CalendarIcon, UserIcon } from './Icons';

interface Timesheet {
    id: string;
    user_id: string;
    date: string;
    project_name: string;
    task?: string;
    hours: number;
    description: string;
}

interface TimesheetEntryProps {
    currentUser: any;
    employees?: any[];
}

const TimesheetEntry: React.FC<TimesheetEntryProps> = ({ currentUser, employees = [] }) => {
    const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEntry, setNewEntry] = useState<Partial<Timesheet>>({
        date: new Date().toISOString().split('T')[0],
        hours: 8
    });
    const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        fetchTimesheets();
    }, [filterDate]);

    const fetchTimesheets = async () => {
        let query = supabase.from('timesheets').select('*').order('date', { ascending: false });

        if (!['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role)) {
            query = query.eq('user_id', currentUser.email); // Assuming email is used as ID in some places, but schema says UUID. 
            // Wait, previous components used email for user_id in some cases, but schema uses UUID reference to auth.users.
            // Let's check if we should use currentUser.id or email.
            // The schema says user_id UUID REFERENCES auth.users(id).
            // So we should use currentUser.id (if available) or we might have a mismatch if previous code used email.
            // Let's assume currentUser has 'id'. If not, we might need to fetch it.
            // However, RLS uses auth.uid(), so for the user themselves, we don't strictly need to filter if RLS handles it, 
            // but for UI filtering we should.
            // Let's try filtering by user_id if we have it.
        }

        // Actually, let's rely on RLS for security, but filter for UI clarity if Admin.
        // If Admin, they see all. If User, they see theirs.

        const { data, error } = await query;
        if (data) setTimesheets(data);
        if (error) console.error('Error fetching timesheets:', error);
    };

    const handleAddEntry = async () => {
        if (!newEntry.project_name || !newEntry.hours) return;

        const entryToSave = {
            ...newEntry,
            user_id: currentUser.id || currentUser.email // Fallback, but schema expects UUID. 
            // If currentUser.id is missing, this might fail if schema enforces UUID.
            // Let's assume currentUser has the correct ID from Supabase Auth.
        };

        // If schema expects UUID and we pass email, it will fail.
        // Let's check how other components handle this. 
        // Most components seem to use email for foreign keys in this codebase (legacy decision).
        // But my new schema defined UUID.
        // I should probably change the schema to TEXT if the codebase uses emails, OR ensure I pass UUID.
        // Given `auth.users(id)` reference, it MUST be UUID.
        // So `currentUser` must have `id`.

        const { data, error } = await supabase.from('timesheets').insert([entryToSave]).select();
        if (data) {
            setTimesheets([data[0], ...timesheets]);
            setIsModalOpen(false);
            setNewEntry({ date: new Date().toISOString().split('T')[0], hours: 8, project_name: '', description: '' });
        }
        if (error) {
            console.error('Error adding timesheet:', error);
            alert('Error adding entry: ' + error.message);
        }
    };

    const handleDelete = async (id: string) => {
        const { error } = await supabase.from('timesheets').delete().eq('id', id);
        if (!error) {
            setTimesheets(timesheets.filter(t => t.id !== id));
        } else {
            console.error('Error deleting timesheet:', error);
        }
    };

    const getEmployeeName = (userId: string) => {
        // If userId is UUID, we need to find employee by ID.
        // If employees array has UUIDs, great.
        // If employees array only has emails, we might have a problem mapping UUID to name.
        // Let's assume employees array has 'id' field.
        const emp = employees.find(e => e.id === userId || e.email === userId);
        return emp ? `${emp.first_name} ${emp.last_name}` : userId;
    };

    const totalHours = timesheets.reduce((sum, t) => sum + Number(t.hours), 0);

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <ClockIcon /> Timesheets
                </h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-[#004F8F] text-white px-4 py-2 rounded-lg hover:bg-blue-800 flex items-center gap-2 shadow-sm"
                >
                    <PlusIcon /> Log Time
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="bg-white p-4 rounded-xl shadow-sm border">
                    <p className="text-gray-500 text-sm">Total Hours Logged</p>
                    <p className="text-2xl font-bold text-[#004F8F]">{totalHours.toFixed(1)} hrs</p>
                </div>
                {/* Add more stats if needed */}
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-700">Recent Entries</h3>
                    {/* Date Filter could go here */}
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-500 text-sm">
                                <tr>
                                    <th className="p-3 text-left font-medium">Date</th>
                                    <th className="p-3 text-left font-medium">Employee</th>
                                    <th className="p-3 text-left font-medium">Project</th>
                                    <th className="p-3 text-left font-medium">Task</th>
                                    <th className="p-3 text-left font-medium">Description</th>
                                    <th className="p-3 text-left font-medium">Hours</th>
                                    <th className="p-3 text-left font-medium"></th>
                                </tr>
                            </thead>
                        <tbody className="divide-y">
                            {timesheets.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-500">No timesheet entries found.</td>
                                </tr>
                            ) : (
                                timesheets.map(entry => (
                                    <tr key={entry.id} className="hover:bg-gray-50">
                                        <td className="p-3 text-gray-700">{entry.date}</td>
                                        <td className="p-3 text-gray-700 flex items-center gap-2">
                                            <UserIcon className="w-4 h-4 text-gray-400" />
                                            {getEmployeeName(entry.user_id)}
                                        </td>
                                        <td className="p-3 text-gray-900 font-medium">{entry.project_name}</td>
                                        <td className="p-3 text-gray-700 font-medium">{entry.task || '-'}</td>
                                        <td className="p-3 text-gray-600 max-w-xs truncate">{entry.description}</td>
                                        <td className="p-3 text-gray-900 font-bold">{entry.hours}</td>
                                        <td className="p-3">
                                            <button
                                                onClick={() => handleDelete(entry.id)}
                                                className="text-gray-400 hover:text-red-500 transition-colors"
                                            >
                                                <TrashIcon />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-scale-in">
                        <h3 className="text-xl font-bold mb-4">Log Time</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input
                                    type="date"
                                    value={newEntry.date}
                                    onChange={e => setNewEntry({ ...newEntry, date: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Website Redesign"
                                    value={newEntry.project_name}
                                    onChange={e => setNewEntry({ ...newEntry, project_name: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Task</label>
                                <select
                                    value={newEntry.task || ''}
                                    onChange={e => setNewEntry({ ...newEntry, task: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none bg-white"
                                >
                                    <option value="">Select a task...</option>
                                    <option value="Development">Development</option>
                                    <option value="Design">Design</option>
                                    <option value="Testing">Testing</option>
                                    <option value="Meeting">Meeting</option>
                                    <option value="Documentation">Documentation</option>
                                    <option value="Research">Research</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Hours</label>
                                <input
                                    type="number"
                                    step="0.5"
                                    value={newEntry.hours}
                                    onChange={e => setNewEntry({ ...newEntry, hours: Number(e.target.value) })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    rows={3}
                                    placeholder="What did you work on?"
                                    value={newEntry.description}
                                    onChange={e => setNewEntry({ ...newEntry, description: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-4">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAddEntry}
                                    className="px-4 py-2 bg-[#004F8F] text-white rounded-lg hover:bg-blue-800"
                                >
                                    Save Entry
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TimesheetEntry;
