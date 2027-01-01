import React, { useState, useEffect } from 'react';
import { BellIcon, PlusIcon, CloseIcon, TrashIcon } from './Icons';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '../supabaseClient';
import { sendNotification } from '../utils/notificationUtils';

interface Announcement {
    id: string;
    title: string;
    message: string;
    created_at: string;
    is_active: boolean;
    priority: 'High' | 'Normal' | 'Low';
    scheduled_for?: string;
}

interface AnnouncementBoardProps {
    isAdmin?: boolean;
    limit?: number; // Added optional limit
}

const AnnouncementBoard: React.FC<AnnouncementBoardProps> = ({ isAdmin = false, limit }) => {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [newAnnouncement, setNewAnnouncement] = useState<{ title: string; message: string; priority: 'High' | 'Normal' | 'Low'; scheduled_for?: string }>({ title: '', message: '', priority: 'Normal', scheduled_for: '' });

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            const res = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    table: 'announcements',
                    action: 'select',
                    order: { column: 'created_at', ascending: false }
                })
            });
            const data = await res.json();
            if (res.ok && data && data.data) setAnnouncements(data.data || []);
        } catch (error) {
            console.error('Error fetching announcements:', error);
        }
    };

    const handleCreate = async () => {
        if (!newAnnouncement.title || !newAnnouncement.message) {
            alert('Please fill in required fields');
            return;
        }

        try {
            const payload = {
                title: newAnnouncement.title,
                message: newAnnouncement.message,
                priority: newAnnouncement.priority,
                scheduled_for: newAnnouncement.scheduled_for ? new Date(newAnnouncement.scheduled_for).toISOString() : null
            };

            const res = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    table: 'announcements',
                    action: 'insert',
                    insertData: payload
                })
            });

            if (!res.ok) {
                const error = await res.json();
                console.error("Announcement Create Error:", error);
                alert(`Failed to create announcement: ${error.error || 'Unknown error'}`);
                throw new Error(error.error);
            } else {
                console.log("Announcement created successfully!");
                // Dispatch system-wide notification
                await sendNotification('all', newAnnouncement.title, newAnnouncement.message, 'info');

                fetchAnnouncements();
                setShowModal(false);
                setNewAnnouncement({ title: '', message: '', priority: 'Normal', scheduled_for: '' });
            }
        } catch (err: any) {
            console.error("CRITICAL ERROR in handleCreate:", err);
            alert(`Critical Error: ${err.message || err}`);
        }
    };

    const deleteAnnouncement = async (id: string) => {
        if (!confirm('Delete this announcement?')) return;
        await fetch('/api/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                table: 'announcements',
                action: 'delete',
                filters: [{ column: 'id', operator: '=', value: id }]
            })
        });
        fetchAnnouncements();
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 h-full overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <h3 className="text-lg font-bold flex items-center gap-2 text-gray-800">
                    <BellIcon className="text-brand-primary w-5 h-5" />
                    System Notifications
                </h3>
                {isAdmin && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-1 bg-brand-primary text-white px-3 py-1.5 rounded-lg hover:bg-brand-dark transition-colors text-sm font-medium"
                    >
                        <PlusIconOutline /> New
                    </button>
                )}
            </div>

            <div className="space-y-3 overflow-y-auto flex-1 p-4 max-h-[300px]">
                {announcements.length === 0 ? (
                    <div className="text-center text-gray-500 py-8 text-sm">No active notifications</div>
                ) : (
                    (limit ? announcements.slice(0, limit) : announcements).map((item) => (
                        <div key={item.id} className={`p-3 rounded-lg border-l-4 ${item.priority === 'High' ? 'border-red-500 bg-red-50' :
                            item.priority === 'Low' ? 'border-green-500 bg-green-50' : 'border-blue-500 bg-blue-50'
                            }`}>
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <h4 className="font-semibold text-gray-800 text-sm">{item.title}</h4>
                                    <p className="text-xs text-gray-600 mt-1 whitespace-pre-wrap">{item.message}</p>
                                    <span className="text-[10px] text-gray-400 mt-2 block">{new Date(item.created_at).toLocaleString()}</span>
                                </div>
                                {isAdmin && (
                                    <button onClick={() => deleteAnnouncement(item.id)} className="text-red-400 hover:text-red-600 ml-2">
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-5 animate-scale-in">
                        <h3 className="text-lg font-bold mb-4">Send Notification</h3>

                        <input
                            className="w-full p-2 border rounded-lg mb-3 text-sm focus:ring-2 focus:ring-brand-primary outline-none"
                            placeholder="Title"
                            value={newAnnouncement.title}
                            onChange={e => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                        />

                        <textarea
                            className="w-full p-3 border rounded-lg mb-3 h-24 text-sm focus:ring-2 focus:ring-brand-primary outline-none resize-none"
                            placeholder="Message body..."
                            value={newAnnouncement.message}
                            onChange={e => setNewAnnouncement({ ...newAnnouncement, message: e.target.value })}
                        />

                        <select
                            className="w-full p-2 border rounded-lg mb-4 text-sm"
                            value={newAnnouncement.priority}
                            onChange={e => setNewAnnouncement({ ...newAnnouncement, priority: e.target.value as any })}
                        >
                            <option value="High">High Priority (Red)</option>
                            <option value="Normal">Normal (Blue)</option>
                            <option value="Low">Low (Green)</option>
                        </select>

                        <div className="mb-4">
                            <label className="block text-xs font-medium text-gray-700 mb-1">Schedule (Optional)</label>
                            <input
                                type="datetime-local"
                                className="w-full p-2 border rounded-lg text-sm"
                                value={newAnnouncement.scheduled_for || ''}
                                onChange={e => setNewAnnouncement({ ...newAnnouncement, scheduled_for: e.target.value })}
                            />
                        </div>

                        <div className="flex justify-end gap-2">
                            <button onClick={() => setShowModal(false)} className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-sm">Cancel</button>
                            <button onClick={handleCreate} className="px-3 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-dark text-sm font-medium">Post Notification</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const PlusIconOutline = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
);

export default AnnouncementBoard;
