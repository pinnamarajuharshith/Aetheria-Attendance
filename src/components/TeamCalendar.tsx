import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { CalendarIcon, PlusIcon, TrashIcon } from './Icons';

interface CalendarEvent {
    id: string;
    title: string;
    date: string;
    type: 'Holiday' | 'Event' | 'Meeting';
    description?: string;
}

interface TeamCalendarProps {
    currentUser: any;
}

const TeamCalendar: React.FC<TeamCalendarProps> = ({ currentUser }) => {
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEvent, setNewEvent] = useState<Partial<CalendarEvent>>({ type: 'Event', date: new Date().toISOString().split('T')[0], title: '' });

    useEffect(() => {
        fetchEvents();
    }, [currentMonth]);

    const fetchEvents = async () => {
        const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).toISOString();
        const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).toISOString();

        const { data } = await supabase
            .from('calendar_events')
            .select('*')
            .gte('date', startOfMonth)
            .lte('date', endOfMonth);

        if (data) setEvents(data);
    };

    const handleAddEvent = async () => {
        if (!newEvent.title || !newEvent.date) return;

        await supabase.from('calendar_events').insert([newEvent]);
        setIsModalOpen(false);
        setNewEvent({ type: 'Event', date: new Date().toISOString().split('T')[0], title: '' });
        fetchEvents();
    };

    const handleDeleteEvent = async (id: string) => {
        if (window.confirm('Delete this event?')) {
            await supabase.from('calendar_events').delete().eq('id', id);
            fetchEvents();
        }
    };

    const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

    const renderCalendarDays = () => {
        const days = [];
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<div key={`empty-${i}`} className="h-24 bg-gray-50/50 border border-gray-100"></div>);
        }
        for (let day = 1; day <= daysInMonth; day++) {
            const dateObj = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
            // Adjust for local timezone offset to get the correct YYYY-MM-DD string
            const offset = dateObj.getTimezoneOffset();
            const dateStr = new Date(dateObj.getTime() - (offset*60*1000)).toISOString().split('T')[0];
            const dayEvents = events.filter(e => e.date && e.date.split('T')[0] === dateStr);

            days.push(
                <div key={day} className="h-24 bg-white border border-gray-100 p-2 hover:bg-blue-50 transition-colors relative group">
                    <span className={`text-sm font-medium ${dayEvents.some(e => e.type === 'Holiday') ? 'text-red-500' : 'text-gray-700'}`}>
                        {day}
                    </span>
                    <div className="mt-1 space-y-1 overflow-y-auto max-h-[calc(100%-20px)] custom-scrollbar">
                        {dayEvents.map(event => (
                            <div key={event.id} className={`text-xs p-1 rounded truncate ${event.type === 'Holiday' ? 'bg-red-100 text-red-700' :
                                event.type === 'Meeting' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                                }`} title={event.title}>
                                {event.title}
                                {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDeleteEvent(event.id); }}
                                        className="ml-1 text-gray-500 hover:text-red-600 hidden group-hover:inline"
                                    >
                                        &times;
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        return days;
    };

    return (
        <div className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <CalendarIcon /> Team Calendar
                </h1>
                <div className="flex items-center gap-4">
                    <div className="flex items-center bg-white rounded-lg shadow-sm border border-gray-200 p-1">
                        <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))} className="px-3 py-1 hover:bg-gray-100 rounded">{'<'}</button>
                        <span className="px-4 font-medium min-w-[150px] text-center">
                            {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </span>
                        <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))} className="px-3 py-1 hover:bg-gray-100 rounded">{'>'}</button>
                    </div>
                    {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) && (
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="bg-[#004F8F] text-white px-4 py-2 rounded-lg hover:bg-blue-800 flex items-center gap-2 shadow-sm"
                        >
                            <PlusIcon /> Add Event
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider">
                            {day}
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-7 flex-1 auto-rows-fr">
                    {renderCalendarDays()}
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-scale-in">
                        <h3 className="text-lg font-bold mb-4">Add Calendar Event</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    value={newEvent.title}
                                    onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input
                                    type="date"
                                    value={newEvent.date}
                                    onChange={e => setNewEvent({ ...newEvent, date: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                <select
                                    value={newEvent.type}
                                    onChange={e => setNewEvent({ ...newEvent, type: e.target.value as any })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                >
                                    <option value="Event">Event</option>
                                    <option value="Holiday">Holiday</option>
                                    <option value="Meeting">Meeting</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAddEvent}
                                    className="px-4 py-2 bg-[#004F8F] text-white rounded-lg hover:bg-blue-800"
                                >
                                    Add Event
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeamCalendar;
