import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { FilterIcon, PlusIcon, EditIcon, TrashIcon } from './Icons';

interface Shift {
    id: string;
    name: string;
    start_time: string;
    end_time: string;
}

const ShiftManagement: React.FC = () => {
    const [shifts, setShifts] = useState<Shift[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingShift, setEditingShift] = useState<Shift | null>(null);
    const [formData, setFormData] = useState({ name: '', start_time: '', end_time: '' });

    useEffect(() => {
        fetchShifts();
    }, []);

    const fetchShifts = async () => {
        const { data, error } = await supabase.from('shifts').select('*');
        if (data) setShifts(data);
        setLoading(false);
    };

    const handleSave = async () => {
        if (editingShift) {
            await supabase.from('shifts').update(formData).eq('id', editingShift.id);
        } else {
            await supabase.from('shifts').insert([formData]);
        }
        setIsModalOpen(false);
        setEditingShift(null);
        setFormData({ name: '', start_time: '', end_time: '' });
        fetchShifts();
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Delete this shift?')) {
            await supabase.from('shifts').delete().eq('id', id);
            fetchShifts();
        }
    };

    const openModal = (shift?: Shift) => {
        if (shift) {
            setEditingShift(shift);
            setFormData({ name: shift.name, start_time: shift.start_time, end_time: shift.end_time });
        } else {
            setEditingShift(null);
            setFormData({ name: '', start_time: '', end_time: '' });
        }
        setIsModalOpen(true);
    };

    return (
        <div className="p-6 h-full flex flex-col bg-gray-50">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#004F8F] flex items-center gap-2">
                        <FilterIcon /> Shift Management
                    </h1>
                    <p className="text-gray-500 text-sm">Define work timings for employees</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="bg-[#004F8F] text-white px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-blue-800 transition-colors flex items-center gap-2"
                >
                    <PlusIcon /> Add Shift
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {shifts.map(shift => (
                    <div key={shift.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-bold text-lg text-gray-800">{shift.name}</h3>
                                <div className="text-sm text-gray-500">Work Shift</div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => openModal(shift)} className="text-gray-400 hover:text-blue-600">
                                    <EditIcon />
                                </button>
                                <button onClick={() => handleDelete(shift.id)} className="text-gray-400 hover:text-red-600">
                                    <TrashIcon />
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                            <div className="bg-green-50 text-green-700 px-3 py-1 rounded-lg font-medium">
                                ☀️ {shift.start_time}
                            </div>
                            <span className="text-gray-400">to</span>
                            <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg font-medium">
                                🌙 {shift.end_time}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl shadow-xl w-96 animate-fade-in">
                        <h3 className="font-bold text-lg mb-4">{editingShift ? 'Edit Shift' : 'New Shift'}</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Shift Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full p-2 border rounded-lg outline-none focus:border-blue-500"
                                    placeholder="e.g. Morning Shift"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                                    <input
                                        type="time"
                                        value={formData.start_time}
                                        onChange={e => setFormData({ ...formData, start_time: e.target.value })}
                                        className="w-full p-2 border rounded-lg outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                                    <input
                                        type="time"
                                        value={formData.end_time}
                                        onChange={e => setFormData({ ...formData, end_time: e.target.value })}
                                        className="w-full p-2 border rounded-lg outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-6">
                                <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button onClick={handleSave} className="px-4 py-2 bg-[#004F8F] text-white rounded-lg hover:bg-blue-800">Save Shift</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShiftManagement;
