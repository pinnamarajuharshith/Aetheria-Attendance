import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { PlusIcon, UserIcon, ClockIcon, CheckCircleIcon } from './Icons';

interface Visitor {
    id: string;
    name: string;
    photo_url: string;
    purpose: string;
    host_id: string;
    check_in: string;
    check_out: string | null;
    status?: string;
    chat_messages?: string;
}

interface VisitorLogProps {
    currentUser: any;
    employees?: any[];
}

const VisitorLog: React.FC<VisitorLogProps> = ({ currentUser, employees = [] }) => {
    const [visitors, setVisitors] = useState<Visitor[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newVisitor, setNewVisitor] = useState<Partial<Visitor>>({
        name: '',
        purpose: '',
        host_id: ''
    });
    const [chatVisitor, setChatVisitor] = useState<Visitor | null>(null);
    const [chatInput, setChatInput] = useState('');

    useEffect(() => {
        fetchVisitors();
    }, []);

    const fetchVisitors = async () => {
        let query = supabase.from('visitors').select('*').order('check_in', { ascending: false });

        // If not admin, maybe only show visitors where they are the host
        if (!['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role)) {
            query = query.eq('host_id', currentUser.email);
        }

        const { data, error } = await query;
        if (data) setVisitors(data);
        if (error) console.error('Error fetching visitors:', error);
    };

    const handleCheckIn = async () => {
        if (!newVisitor.name || !newVisitor.host_id) return;

        const { data, error } = await supabase.from('visitors').insert([newVisitor]).select();
        if (data) {
            setVisitors([data[0], ...visitors]);
            setIsModalOpen(false);
            setNewVisitor({ name: '', purpose: '', host_id: '' });
        }
        if (error) console.error('Error checking in visitor:', error);
    };

    const handleCheckOut = async (id: string) => {
        const { error } = await supabase.from('visitors').update({ check_out: new Date().toISOString(), status: 'Checked Out' }).eq('id', id);
        if (!error) {
            setVisitors(visitors.map(v => v.id === id ? { ...v, check_out: new Date().toISOString(), status: 'Checked Out' } : v));
        } else {
            console.error('Error checking out visitor:', error);
        }
    };

    const handleUpdateStatus = async (id: string, newStatus: string) => {
        const { error } = await supabase.from('visitors').update({ status: newStatus }).eq('id', id);
        if (!error) {
            setVisitors(visitors.map(v => v.id === id ? { ...v, status: newStatus } : v));
        } else {
            console.error('Error updating visitor status:', error);
        }
    };

    const handleUpdateExpectedTime = async (time: string) => {
        if (!chatVisitor) return;
        let chatData: { messages: any[], expectedTime: string } = { messages: [], expectedTime: '' };
        try { 
            const parsed = JSON.parse(chatVisitor.chat_messages || '{"messages":[]}'); 
            if (Array.isArray(parsed)) chatData.messages = parsed;
            else chatData = parsed;
        } catch(e) {}
        
        chatData.expectedTime = time;
        const newChatJson = JSON.stringify(chatData);
        
        const { error } = await supabase.from('visitors').update({ chat_messages: newChatJson }).eq('id', chatVisitor.id);
        if (!error) {
            const updated = { ...chatVisitor, chat_messages: newChatJson };
            setChatVisitor(updated);
            setVisitors(visitors.map(v => v.id === chatVisitor.id ? updated : v));
        }
    };

    const handleSendMessage = async () => {
        if (!chatVisitor || !chatInput.trim()) return;
        let chatData: { messages: any[], expectedTime: string } = { messages: [], expectedTime: '' };
        try { 
            const parsed = JSON.parse(chatVisitor.chat_messages || '{"messages":[]}'); 
            if (Array.isArray(parsed)) chatData.messages = parsed;
            else chatData = parsed;
        } catch(e) {}
        
        chatData.messages.push({ sender: 'Host', text: chatInput, time: new Date().toISOString() });
        const newChatJson = JSON.stringify(chatData);
        
        const { error } = await supabase.from('visitors').update({ chat_messages: newChatJson }).eq('id', chatVisitor.id);
        if (!error) {
            const updated = { ...chatVisitor, chat_messages: newChatJson };
            setChatVisitor(updated);
            setVisitors(visitors.map(v => v.id === chatVisitor.id ? updated : v));
            setChatInput('');
        }
    };

    const getHostName = (hostId: string) => {
        const emp = employees.find(e => e.id === hostId || e.email === hostId);
        return emp ? (emp.name || `${emp.first_name} ${emp.last_name}`) : 'Unknown Host';
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <UserIcon className="w-6 h-6" /> Clients
                </h1>
                {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-[#004F8F] text-white px-4 py-2 rounded-lg hover:bg-blue-800 flex items-center gap-2 shadow-sm"
                    >
                        <PlusIcon /> Check In Visitor
                    </button>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 font-medium border-b">
                            <tr>
                                <th className="p-3">Visitor Name</th>
                                <th className="p-3">Purpose</th>
                                <th className="p-3">Host</th>
                                <th className="p-3">Check In</th>
                                <th className="p-3">Check Out</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {visitors.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-gray-500">No visitors logged.</td>
                                </tr>
                            ) : (
                                visitors.map(visitor => (
                                    <tr key={visitor.id} className="hover:bg-gray-50">
                                        <td className="p-3 font-medium text-gray-900">{visitor.name}</td>
                                        <td className="p-3 text-gray-600">{visitor.purpose}</td>
                                        <td className="p-3 text-gray-700">{getHostName(visitor.host_id)}</td>
                                        <td className="p-3 text-gray-600">
                                            {new Date(visitor.check_in).toLocaleString()}
                                        </td>
                                        <td className="p-3 text-gray-600">
                                            {visitor.check_out ? new Date(visitor.check_out).toLocaleString() : '-'}
                                        </td>
                                        <td className="p-3">
                                            <div className="flex flex-col items-start gap-1">
                                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                                                    visitor.status === 'Waiting' ? 'bg-orange-100 text-orange-700 animate-pulse' :
                                                    visitor.status === 'Meeting In Progress' ? 'bg-green-100 text-green-700' :
                                                    visitor.check_out ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-700'
                                                }`}>
                                                    {visitor.status || (visitor.check_out ? 'Checked Out' : 'On Premises')}
                                                </span>
                                                {(() => {
                                                    try {
                                                        const p = JSON.parse(visitor.chat_messages || '{"messages":[]}');
                                                        if (p.expectedTime) {
                                                            return <span className="text-[10px] text-gray-500 font-medium whitespace-nowrap bg-gray-100 px-2 py-0.5 rounded">Wait: {p.expectedTime}</span>
                                                        }
                                                    } catch(e) {}
                                                    return null;
                                                })()}
                                            </div>
                                        </td>
                                        <td className="p-3">
                                            {(!visitor.check_out && (['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) || currentUser.id === visitor.host_id || currentUser.email === visitor.host_id)) && (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => setChatVisitor(visitor)}
                                                        className="text-blue-600 hover:text-blue-800 text-sm font-bold bg-blue-50 px-2 py-1 rounded"
                                                    >
                                                        Chat
                                                    </button>
                                                    {visitor.status === 'Waiting' && (
                                                        <button
                                                            onClick={() => handleUpdateStatus(visitor.id, 'Meeting In Progress')}
                                                            className="text-green-600 hover:text-green-800 text-sm font-bold bg-green-50 px-2 py-1 rounded"
                                                        >
                                                            Meet
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleCheckOut(visitor.id)}
                                                        className="text-gray-600 hover:text-gray-800 text-sm font-bold bg-gray-100 px-2 py-1 rounded"
                                                    >
                                                        End Visit
                                                    </button>
                                                </div>
                                            )}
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
                        <h3 className="text-xl font-bold mb-4">Visitor Check In</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Visitor Name</label>
                                <input
                                    type="text"
                                    value={newVisitor.name}
                                    onChange={e => setNewVisitor({ ...newVisitor, name: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Purpose</label>
                                <input
                                    type="text"
                                    value={newVisitor.purpose}
                                    onChange={e => setNewVisitor({ ...newVisitor, purpose: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Host (Employee)</label>
                                <select
                                    value={newVisitor.host_id}
                                    onChange={e => setNewVisitor({ ...newVisitor, host_id: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                >
                                    <option value="">Select Host</option>
                                    {employees.map(emp => (
                                        <option key={emp.id || emp.email} value={emp.id || emp.email}>
                                            {emp.name || `${emp.first_name} ${emp.last_name}`}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-4">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCheckIn}
                                    className="px-4 py-2 bg-[#004F8F] text-white rounded-lg hover:bg-blue-800"
                                >
                                    Check In
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {chatVisitor && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-scale-in flex flex-col h-[500px]">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold">Chat with {chatVisitor.name}</h3>
                            <button onClick={() => setChatVisitor(null)} className="text-gray-500 hover:text-gray-800 font-bold">&times;</button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 border-t border-gray-200">
                            {(() => {
                                let chatData: { messages: any[], expectedTime: string } = { messages: [], expectedTime: '' };
                                try { 
                                    const parsed = JSON.parse(chatVisitor.chat_messages || '{"messages":[]}'); 
                                    if (Array.isArray(parsed)) chatData.messages = parsed;
                                    else chatData = parsed;
                                } catch(e) {}
                                
                                if (chatData.messages.length === 0) {
                                    return <div className="text-center text-sm text-gray-500 mt-10">No messages yet. Send a message to guide your visitor!</div>;
                                }
                                return chatData.messages.map((msg: any, i: number) => (
                                    <div key={i} className={`flex ${msg.sender === 'Host' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[80%] p-3 rounded-xl text-sm ${msg.sender === 'Host' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                                            <div className="font-bold text-[10px] opacity-75 mb-1">{msg.sender === 'Host' ? 'You' : msg.sender}</div>
                                            {msg.text}
                                            <div className="text-[8px] opacity-50 mt-1 text-right">{new Date(msg.time).toLocaleTimeString()}</div>
                                        </div>
                                    </div>
                                ));
                            })()}
                        </div>
                        <div className="p-3 bg-white border-t border-gray-200 flex items-center gap-3">
                            <span className="text-xs font-bold text-gray-600 whitespace-nowrap">Expected Wait:</span>
                            <div className="flex gap-2 flex-1 overflow-x-auto pb-1 scrollbar-thin">
                                {['5 mins', '10 mins', '15 mins', '30 mins', 'None'].map(t => {
                                    let current = '';
                                    try {
                                        const p = JSON.parse(chatVisitor.chat_messages || '{"messages":[]}');
                                        current = p.expectedTime || '';
                                    } catch(e) {}
                                    const isActive = current === t;
                                    
                                    return (
                                        <button 
                                            key={t}
                                            onClick={() => handleUpdateExpectedTime(t === 'None' ? '' : t)}
                                            className={`whitespace-nowrap text-[10px] px-3 py-1 rounded-full border font-medium transition-colors ${isActive ? 'bg-indigo-100 text-indigo-700 border-indigo-300' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'}`}
                                        >
                                            {t}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="p-4 border-t border-gray-200">
                            <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-thin">
                                {["I'll be there in 5 mins", "I'll be there in 10 mins", "Please wait 15 mins", "I'm running late!"].map(reply => (
                                    <button 
                                        key={reply} 
                                        onClick={() => setChatInput(reply)} 
                                        className="whitespace-nowrap text-[11px] bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1 rounded-full border border-blue-200 transition-colors font-medium"
                                    >
                                        {reply}
                                    </button>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <input 
                                    type="text"
                                    value={chatInput}
                                    onChange={e => setChatInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                                    placeholder="Type a message..."
                                    className="flex-1 p-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
                                />
                                <button onClick={handleSendMessage} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-bold">
                                    Send
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VisitorLog;
