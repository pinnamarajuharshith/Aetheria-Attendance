import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import { supabase } from '../supabaseClient';
import { sendNotification } from '../utils/notificationUtils';
import VideoCall from './VideoCall';

interface Message {
    id: string;
    sender_id: string;
    receiver_id: string;
    content: string;
    created_at: string;
    is_read: boolean;
}

interface ChatSystemProps {
    currentUser: UserProfile;
    users: UserProfile[];
}

const getRoomName = (user1: string, user2: string) => {
    const sorted = [user1, user2].sort();
    return `aetheria_presence_call_${sorted[0].replace(/[^a-zA-Z0-9]/g, '')}_${sorted[1].replace(/[^a-zA-Z0-9]/g, '')}`;
};

const ChatSystem: React.FC<ChatSystemProps> = ({ currentUser, users }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isCalling, setIsCalling] = useState<'video' | 'audio' | false>(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [groups, setGroups] = useState<UserProfile[]>([]);
    const [isCreatingGroup, setIsCreatingGroup] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [selectedMembers, setSelectedMembers] = useState<string[]>([]);


    // 1. Fetch initial messages and subscribe to realtime updates
    useEffect(() => {
        fetchMessages();

        const channel = supabase
            .channel('public:messages')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'messages' },
                (payload) => {
                    const newMsg = payload.new as Message;
                    // Only add if it belongs to current user (sender or receiver)
                    if (newMsg.sender_id === currentUser.email || newMsg.receiver_id === currentUser.email) {
                        setMessages(prev => {
                            // Prevent duplicates from optimistic rendering
                            if (prev.some(m => m.id === newMsg.id || (m.content === newMsg.content && Math.abs(new Date(m.created_at).getTime() - new Date(newMsg.created_at).getTime()) < 5000))) {
                                return prev;
                            }
                            return [...prev, newMsg];
                        });
                    }
                }
            )
            .subscribe();

        const intervalId = setInterval(fetchMessages, 3000);

        return () => {
            supabase.removeChannel(channel);
            clearInterval(intervalId);
        };
    }, [currentUser.email]);

    
    useEffect(() => {
        const stored = localStorage.getItem('chat_groups');
        if (stored) {
            setGroups(JSON.parse(stored));
        }
    }, []);

    const fetchMessages = async () => {
        const { data, error } = await supabase
            .from('chat_messages')
            .select('*')
            .or(`sender_id.eq.${currentUser.email},receiver_id.eq.${currentUser.email}`)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error fetching messages from Supabase, falling back to local mock:', error);
            const localMsgs = JSON.parse(localStorage.getItem('mock_messages') || '[]');
            setMessages(prev => {
                const newMsgs = localMsgs.filter((m: Message) => m.sender_id === currentUser.email || m.receiver_id === currentUser.email);
                if (prev.length === newMsgs.length && JSON.stringify(prev) === JSON.stringify(newMsgs)) return prev;
                return newMsgs;
            });
        } else {
            setMessages(prev => {
                const newMsgs = data || [];
                if (prev.length === newMsgs.length && JSON.stringify(prev) === JSON.stringify(newMsgs)) return prev;
                return newMsgs;
            });
        };
    }

    // Scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

        if (selectedUser) {
            const unread = messages.filter(m => m.sender_id === selectedUser.email && m.receiver_id === currentUser.email && !m.is_read);
            if (unread.length > 0) {
                // Optimistically update local state
                setMessages(prev => prev.map(m => 
                    m.sender_id === selectedUser.email && m.receiver_id === currentUser.email ? { ...m, is_read: true } : m
                ));
                
                // Update in database
                supabase
                    .from('chat_messages')
                    .update({ is_read: true })
                    .eq('sender_id', selectedUser.email)
                    .eq('receiver_id', currentUser.email)
                    .eq('is_read', false)
                    .then(({ error }) => {
                        if (error) console.error("Error marking messages as read:", error);
                    });
            }
        }
    }, [messages, selectedUser, currentUser.email]);

    const sendMessage = async (text: string) => {
        if (!text.trim() || !selectedUser) return;

        const newMsg: Message = {
            id: Date.now().toString(),
            sender_id: currentUser.email,
            receiver_id: selectedUser.email,
            content: text,
            created_at: new Date().toISOString(),
            is_read: false
        };

        setMessages(prev => [...prev, newMsg]);

        const { error } = await supabase
            .from('chat_messages')
            .insert([
                {
                    sender_id: currentUser.email,
                    receiver_id: selectedUser.email,
                    content: text,
                    created_at: new Date().toISOString()
                }
            ]);

        if (error) {
            console.warn('Supabase insert failed, using mock local storage:', error.message);
            const localMsgs = JSON.parse(localStorage.getItem('mock_messages') || '[]');
            localMsgs.push(newMsg);
            localStorage.setItem('mock_messages', JSON.stringify(localMsgs));
        }
        
        await sendNotification(selectedUser.email, 'New Message', `${currentUser.name} sent you a message.`, 'info');
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim() || !selectedUser) return;

        const text = inputText;
        setInputText(''); // Optimistic clear
        await sendMessage(text);
    };


    // Filter messages for current conversation
    const currentMessages = selectedUser ? messages.filter(m => {
    if (selectedUser.email.startsWith('GROUP_')) {
        return m.receiver_id === selectedUser.email;
    }
    return (m.sender_id === currentUser.email && m.receiver_id === selectedUser.email) ||
           (m.sender_id === selectedUser.email && m.receiver_id === currentUser.email);
}) : [];

    // Filter users list
    const filteredUsers = [...groups, ...users].filter(u =>
        u.email !== currentUser.email &&
        ((u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="flex h-full bg-gray-100 overflow-hidden">
            {/* Group Creation UI */}
            {isCreatingGroup && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl w-96 shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">Create Group</h3>
                        <input
                            type="text"
                            placeholder="Group Name (e.g. Sales Team 2026)"
                            value={newGroupName}
                            onChange={e => setNewGroupName(e.target.value)}
                            className="w-full p-2 border rounded-lg mb-4"
                        />
                        <div className="max-h-48 overflow-y-auto mb-4 border rounded-lg p-2">
                            {users.filter(u => u.email !== currentUser.email).map(u => (
                                <label key={u.email} className="flex items-center gap-2 p-1 hover:bg-gray-50">
                                    <input type="checkbox" checked={selectedMembers.includes(u.email)} onChange={(e) => {
                                        if (e.target.checked) setSelectedMembers(prev => [...prev, u.email]);
                                        else setSelectedMembers(prev => prev.filter(email => email !== u.email));
                                    }} />
                                    {u.name}
                                </label>
                            ))}
                        </div>
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setIsCreatingGroup(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg">Cancel</button>
                            <button onClick={() => {
                                if (!newGroupName.trim()) return;
                                const newGroup = {
                                    email: 'GROUP_' + Date.now(),
                                    name: newGroupName,
                                    role: 'Group (' + (selectedMembers.length + 1) + ' members)',
                                    avatar: '',
                                    status: 'active',
                                    company: 'Group',
                                    department: 'Groups',
                                    created_at: new Date().toISOString()
                                };
                                const updatedGroups = [...groups, newGroup as UserProfile];
                                setGroups(updatedGroups);
                                localStorage.setItem('chat_groups', JSON.stringify(updatedGroups));
                                setIsCreatingGroup(false);
                                setNewGroupName('');
                                setSelectedMembers([]);
                                setSelectedUser(newGroup as UserProfile);
                            }} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Create</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Sidebar (User List) */}
            <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                    
                    <div className="flex justify-between items-center mb-2">
                        <h2 className="font-bold text-gray-800">Chats</h2>
                        <button onClick={() => setIsCreatingGroup(true)} className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200">+ Group</button>
                    </div>

                    <input
                        type="text"
                        placeholder="Search people..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-brand-primary"
                    />
                </div>
                <div className="flex-1 overflow-y-auto">
                    {filteredUsers.map(user => {
                        const unreadCount = messages.filter(m => m.sender_id === user.email && m.receiver_id === currentUser.email && !m.is_read).length;
                        const lastMsg = messages.filter(m =>
                            (m.sender_id === user.email && m.receiver_id === currentUser.email) ||
                            (m.sender_id === currentUser.email && m.receiver_id === user.email)
                        ).pop();

                        return (
                            <button
                                key={user.email}
                                onClick={() => setSelectedUser(user)}
                                className={`w-full text-left p-4 hover:bg-gray-50 flex items-center gap-3 transition-colors border-b border-gray-50
                                    ${selectedUser?.email === user.email ? 'bg-blue-50 border-l-4 border-brand-primary' : ''}
                                `}
                            >
                                <div className="relative">
                                    <img src={user.avatar || '/aetheria_logo.png'} alt="" className="w-10 h-10 rounded-full object-cover" />
                                    {unreadCount > 0 && (
                                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full font-bold">
                                            {unreadCount}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline">
                                        <div className="font-medium text-gray-900 truncate">{user.name}</div>
                                        {lastMsg && (
                                            <div className="text-[10px] text-gray-400">
                                                {new Date(lastMsg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-xs text-gray-500 truncate">
                                        {lastMsg ? lastMsg.content : <span className="italic text-gray-400">Start a conversation</span>}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col h-full relative bg-[#e5ddd5]">
                {!selectedUser ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                        <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mb-4 text-4xl">💬</div>
                        <h3 className="text-xl font-bold text-gray-600">Select a conversation</h3>
                        <p className="max-w-xs mt-2">Choose a user from the sidebar to start chatting with them.</p>
                    </div>
                ) : (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between shadow-sm z-10">
                            <div className="flex items-center gap-3">
                                <img src={selectedUser.avatar || '/aetheria_logo.png'} alt="" className="w-10 h-10 rounded-full" />
                                <div>
                                    <div className="font-bold text-gray-800">{selectedUser.name}</div>
                                    <div className="text-xs text-gray-500">
                                        {selectedUser.role !== selectedUser.name && `${selectedUser.role} • `}
                                        {selectedUser.company || 'Aetheria'}
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={async () => {
                                        setIsCalling('audio');
                                        // Send notification to the employee being called (Mobile App & Chrome)
                                        await sendNotification(selectedUser.email, 'Incoming Audio Call', `${currentUser.name} is calling you! Open Chat to join.`, 'info');
                                        
                                        // Send notification to admin (Chrome)
                                        await sendNotification('admin@test.com', 'Call Started', `${currentUser.name} initiated an audio call with ${selectedUser.name}`, 'info');
                                        
                                        // Common/Global alert mechanism (to HR/Admins)
                                        await sendNotification('hr@test.com', 'Call Started', `${currentUser.name} initiated an audio call with ${selectedUser.name}`, 'info');
                                        
                                        sendMessage(`📞 I'm calling you on Audio. Please join using this link: [File: Join Audio Call](https://meet.jit.si/${getRoomName(currentUser.email, selectedUser.email)})`);
                                    }}
                                    className="p-2 bg-purple-100 text-purple-600 rounded-full hover:bg-purple-200 transition-colors"
                                    title="Start Audio Call"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                                    </svg>
                                </button>
                                <button
                                    onClick={() => {
                                        setIsCalling('video');
                                        sendMessage(`📹 I'm calling you on Video. Please join using this link: [File: Join Video Call](https://meet.jit.si/${getRoomName(currentUser.email, selectedUser.email)})`);
                                    }}
                                    className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors"
                                    title="Start Video Call"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M23 7l-7 5 7 5V7z"></path>
                                        <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
                                    </svg>
                                </button>
                            </div>
                        </div>


                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {currentMessages.map(msg => {
                                const isMe = msg.sender_id === currentUser.email;
                                
                                // Parse [File: name](url) links
                                const contentParts = msg.content.split(/(\[File:.*?\]\(.*?\))/g);
                                
                                return (
                                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[70%] p-3 rounded-lg shadow-sm text-sm relative break-words
                                            ${isMe ? 'bg-[#dcf8c6] rounded-tr-none' : 'bg-white rounded-tl-none'}
                                        `}>
                                            <div>
                                                {contentParts.map((part: string, i: number) => {
                                                    const match = part.match(/\[File: (.*?)\]\((.*?)\)/);
                                                    if (match) {
                                                        return (
                                                            <a key={i} href={match[2]} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-600 hover:underline bg-white/50 p-1 rounded border border-blue-200 mt-1 mb-1 w-max">
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path></svg>
                                                                {match[1]}
                                                            </a>
                                                        );
                                                    }
                                                    return <span key={i}>{part}</span>;
                                                })}
                                            </div>
                                            <div className="text-[10px] text-gray-500 text-right mt-1 flex items-center justify-end gap-1">
                                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                {isMe && <span className="text-blue-500">✓</span>}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSend} className="p-4 bg-gray-100 border-t border-gray-200">
                            <div className="flex gap-2 items-center">
                                <label className="cursor-pointer p-2 text-gray-500 hover:text-brand-primary transition-colors">
                                    <input type="file" className="hidden" onChange={async (e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            const file = e.target.files[0];
                                            const formData = new FormData();
                                            formData.append('file', file);
                                            try {
                                                const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                                const data = await res.json();
                                                if (data.url) {
                                                    setInputText(prev => prev + (prev ? ' ' : '') + `[File: ${data.filename}](${data.url})`);
                                                }
                                            } catch(err) {
                                                alert('Upload failed');
                                            }
                                        }
                                    }} />
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path>
                                    </svg>
                                </label>
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    placeholder={`Message ${selectedUser.name}...`}
                                    className="flex-1 p-3 rounded-full border border-gray-300 focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                                />
                                <button
                                    type="submit"
                                    disabled={!inputText.trim()}
                                    className="bg-brand-primary text-white p-3 rounded-full hover:bg-brand-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                                >
                                    <svg className="w-6 h-6 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                                    </svg>
                                </button>
                            </div>
                        </form>
                    </>
                )
                }
            </div >

            {/* Video Call Modal */}
            {
                isCalling && selectedUser && (
                    <VideoCall
                        roomName={getRoomName(currentUser.email, selectedUser.email)}
                        userName={currentUser.name}
                        currentUserEmail={currentUser.email}
                        initialVoiceOnly={isCalling === 'audio'}
                        onEndCall={() => setIsCalling(false)}
                    />
                )
            }
        </div >
    );
};

export default ChatSystem;
