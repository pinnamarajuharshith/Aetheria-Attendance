import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { LifebuoyIcon, PlusIcon, UserIcon, CheckCircleIcon } from './Icons';

interface Ticket {
    id: string;
    employee_id: string;
    subject: string;
    description: string;
    category: string;
    priority: 'Low' | 'Medium' | 'High' | 'Critical';
    status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
    assigned_to?: string;
    created_at: string;
}

interface HelpDeskProps {
    currentUser: any;
    employees: any[];
    onNotify?: (msg: string, type: 'success' | 'error') => void;
}

const HelpDesk: React.FC<HelpDeskProps> = ({ currentUser, employees, onNotify }) => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newTicket, setNewTicket] = useState<Partial<Ticket>>({
        category: 'IT',
        priority: 'Medium',
        status: 'Open',
        subject: '',
        description: ''
    });
    const [filter, setFilter] = useState('All');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            let query = supabase.from('tickets').select('*').order('created_at', { ascending: false });

            if (!['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) && currentUser.role !== 'Admin') {
                query = query.eq('employee_id', currentUser.email);
            }

            const { data, error } = await query;
            if (error) throw error;
            if (data) setTickets(data);
        } catch (error) {
            console.error('Error fetching tickets:', error);
        }
    };

    const handleCreateTicket = async () => {
        if (!newTicket.subject || !newTicket.description) {
            onNotify?.('Please fill in all required fields', 'error');
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                ...newTicket,
                employee_id: currentUser.email
            };

            const { error } = await supabase.from('tickets').insert([payload]);
            if (error) throw error;

            setIsModalOpen(false);
            setNewTicket({ category: 'IT', priority: 'Medium', status: 'Open', subject: '', description: '' });
            onNotify?.('Ticket created successfully', 'success');
            fetchTickets();
        } catch (error: any) {
            console.error('Error creating ticket:', error);
            onNotify?.(`Failed to create ticket: ${error.message}`, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const updateTicketStatus = async (id: string, status: string) => {
        await supabase.from('tickets').update({ status }).eq('id', id);
        fetchTickets();
    };

    const getEmployeeName = (email: string) => {
        const emp = employees.find(e => e.email === email);
        return emp ? `${emp.first_name} ${emp.last_name}` : email;
    };

    const filteredTickets = filter === 'All' ? tickets : tickets.filter(t => t.status === filter);

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'Critical': return 'bg-red-100 text-red-800 border-red-200';
            case 'High': return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            default: return 'bg-green-100 text-green-800 border-green-200';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Open': return 'bg-blue-100 text-blue-800';
            case 'In Progress': return 'bg-purple-100 text-purple-800';
            case 'Resolved': return 'bg-green-100 text-green-800';
            case 'Closed': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <LifebuoyIcon className="text-red-500" /> Help Desk
                </h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-[#004F8F] text-white px-4 py-2 rounded-lg hover:bg-blue-800 flex items-center gap-2 shadow-sm"
                >
                    <PlusIcon /> New Ticket
                </button>
            </div>

            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {['All', 'Open', 'In Progress', 'Resolved', 'Closed'].map(status => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filter === status
                            ? 'bg-[#004F8F] text-white'
                            : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-4">
                {filteredTickets.map(ticket => (
                    <div key={ticket.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`text-xs px-2 py-1 rounded border ${getPriorityColor(ticket.priority)}`}>
                                        {ticket.priority}
                                    </span>
                                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                        {ticket.category}
                                    </span>
                                </div>
                                <h3 className="font-bold text-lg text-gray-900">{ticket.subject}</h3>
                            </div>
                            <div className="flex items-center gap-2">
                                {(['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) || currentUser.role === 'Admin') && (
                                    <select
                                        value={ticket.status}
                                        onChange={(e) => updateTicketStatus(ticket.id, e.target.value)}
                                        className={`text-sm px-3 py-1 rounded-full border-none focus:ring-0 cursor-pointer font-medium ${getStatusColor(ticket.status)}`}
                                    >
                                        <option value="Open">Open</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Resolved">Resolved</option>
                                        <option value="Closed">Closed</option>
                                    </select>
                                )}
                                {(!['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) && currentUser.role !== 'Admin') && (
                                    <span className={`text-sm px-3 py-1 rounded-full font-medium ${getStatusColor(ticket.status)}`}>
                                        {ticket.status}
                                    </span>
                                )}
                            </div>
                        </div>

                        <p className="text-gray-600 mb-4 bg-gray-50 p-3 rounded-lg text-sm">{ticket.description}</p>

                        <div className="flex justify-between items-center text-xs text-gray-500 border-t pt-4">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1">
                                    <UserIcon className="w-3 h-3" /> {getEmployeeName(ticket.employee_id)}
                                </span>
                                <span>Created: {new Date(ticket.created_at).toLocaleDateString()}</span>
                            </div>
                            {ticket.assigned_to && (
                                <span className="text-[#004F8F]">Assigned to: {getEmployeeName(ticket.assigned_to)}</span>
                            )}
                        </div>
                    </div>
                ))}
                {filteredTickets.length === 0 && (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        No tickets found.
                    </div>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-scale-in">
                        <h3 className="text-xl font-bold mb-4">Submit Support Ticket</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                                <input
                                    type="text"
                                    value={newTicket.subject}
                                    onChange={e => setNewTicket({ ...newTicket, subject: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                    placeholder="Brief summary of the issue"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                    <select
                                        value={newTicket.category}
                                        onChange={e => setNewTicket({ ...newTicket, category: e.target.value })}
                                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                    >
                                        <option value="IT">IT Support</option>
                                        <option value="HR">HR Inquiry</option>
                                        <option value="Payroll">Payroll</option>
                                        <option value="Facilities">Facilities</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                                    <select
                                        value={newTicket.priority}
                                        onChange={e => setNewTicket({ ...newTicket, priority: e.target.value as any })}
                                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    rows={5}
                                    value={newTicket.description}
                                    onChange={e => setNewTicket({ ...newTicket, description: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                    placeholder="Please describe the issue in detail..."
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-4 border-t mt-2">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateTicket}
                                    className="px-4 py-2 bg-[#004F8F] text-white rounded-lg hover:bg-blue-800"
                                >
                                    Submit Ticket
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HelpDesk;
