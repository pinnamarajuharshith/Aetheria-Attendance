import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { sendNotification } from '../utils/notificationUtils';
import { UserIcon } from './Icons';

interface VisitorCheckInProps {
  onNotify?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

const VisitorCheckIn: React.FC<VisitorCheckInProps> = ({ onNotify }) => {
  const [employees, setEmployees] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [hostEmail, setHostEmail] = useState('');
  const [purpose, setPurpose] = useState('Interview');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitted_in' | 'submitted_out'>('idle');
  const [mode, setMode] = useState<'in' | 'out'>('in');
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [expectedTime, setExpectedTime] = useState<string>('');
  const [chatInput, setChatInput] = useState('');

  useEffect(() => {
    fetchEmployees();
    const savedId = sessionStorage.getItem('visitor_id');
    const savedName = sessionStorage.getItem('visitor_name');
    const savedHost = sessionStorage.getItem('visitor_host');
    if (sessionStorage.getItem('visitor_checked_in') === 'true' && savedId) {
      setVisitorId(savedId);
      if (savedName) setName(savedName);
      if (savedHost) setHostEmail(savedHost);
      setStatus('submitted_in');
    }
  }, []);

  useEffect(() => {
    if (status === 'submitted_in' && visitorId) {
      const interval = setInterval(async () => {
        const { data } = await supabase.from('visitors').select('chat_messages, status').eq('id', visitorId).single();
        if (data) {
          if (data.chat_messages) {
            try {
              const parsed = JSON.parse(data.chat_messages);
              if (Array.isArray(parsed)) {
                 setChatMessages(parsed);
              } else {
                 setChatMessages(parsed.messages || []);
                 setExpectedTime(parsed.expectedTime || '');
              }
            } catch(e) {}
          }
          if (data.status === 'Checked Out') {
            setStatus('submitted_out');
            sessionStorage.removeItem('visitor_checked_in');
            sessionStorage.removeItem('visitor_id');
          }
        }
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [status, visitorId]);

  const fetchEmployees = async () => {
    const { data } = await supabase.from('profiles').select('name, email');
    if (data) setEmployees(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !hostEmail) return;
    setLoading(true);

    try {
      if (mode === 'in') {
        if (!hostEmail) return;
        // Insert into visitors table with status 'Waiting'
        const { data: vData } = await supabase.from('visitors').insert([{
          name,
          purpose,
          host_id: hostEmail,
          status: 'Waiting'
        }]).select();

        // Call the backend API to securely dispatch email/SMS notifications
        await fetch('/api/notifications/visitor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hostEmail, visitorName: name, purpose })
        });
        
        // Dispatch in-app chrome notification to the host
        await sendNotification(hostEmail, 'Visitor Arrived', `${name} is waiting for you at the front desk.`, 'info');

        if (onNotify) onNotify('Host notified successfully.', 'success');
        if (vData && vData[0]) {
          setVisitorId(vData[0].id);
          sessionStorage.setItem('visitor_id', vData[0].id);
          sessionStorage.setItem('visitor_name', name);
          sessionStorage.setItem('visitor_host', hostEmail);
        }
        setStatus('submitted_in');
        sessionStorage.setItem('visitor_checked_in', 'true');
      } else {
        // Check Out
        await supabase.from('visitors')
          .update({ check_out: new Date().toISOString(), status: 'Checked Out' })
          .eq('name', name)
          .is('check_out', null);

        if (onNotify) onNotify('Checked out successfully.', 'success');
        setStatus('submitted_out');
        sessionStorage.removeItem('visitor_checked_in');
      }
    } catch (err) {
      const error = err as any;
      if (onNotify) onNotify('Error checking in: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim() || !visitorId) return;
    const newMsgs = [...chatMessages, { sender: name, text: chatInput, time: new Date().toISOString() }];
    
    const chatData = { messages: newMsgs, expectedTime };
    await supabase.from('visitors').update({ chat_messages: JSON.stringify(chatData) }).eq('id', visitorId);
    
    setChatMessages(newMsgs);
    setChatInput('');
  };

  if (status === 'submitted_in') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full flex flex-col h-[600px] overflow-hidden animate-scale-in">
          <div className="p-6 text-center border-b border-gray-100 bg-gradient-to-r from-blue-600 to-indigo-700 text-white relative">
            <h2 className="text-xl font-extrabold mb-1">You're Checked In!</h2>
            <p className="text-blue-100 text-sm font-medium">Your host has been notified.</p>
            <div className={`mt-3 inline-block backdrop-blur-md border px-3 py-1 rounded-full text-xs font-bold shadow-sm transition-all duration-500 ${expectedTime ? 'bg-white/20 border-white/30 animate-pulse-slow' : 'bg-black/10 border-black/20 text-blue-100'}`}>
                Expected Wait: {expectedTime || 'Pending...'}
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-3">
             {chatMessages.length === 0 ? (
                <div className="text-center text-sm text-gray-500 mt-10">Waiting for {hostEmail} to respond...</div>
             ) : (
                chatMessages.map((msg: any, i: number) => (
                    <div key={i} className={`flex ${msg.sender === name ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-xl text-sm ${msg.sender === name ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                            <div className="font-bold text-[10px] opacity-75 mb-1">{msg.sender}</div>
                            {msg.text}
                        </div>
                    </div>
                ))
             )}
          </div>
          
          <div className="p-4 border-t border-gray-100 bg-white flex gap-2 items-center">
            <input 
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                placeholder="Message your host..."
                className="flex-1 p-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-sm"
            />
            <button onClick={handleSendChat} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium text-sm">
                Send
            </button>
          </div>
          <div className="p-2 text-center bg-gray-50 border-t border-gray-200">
             <button onClick={() => {
                sessionStorage.removeItem('visitor_checked_in');
                sessionStorage.removeItem('visitor_id');
                sessionStorage.removeItem('visitor_name');
                sessionStorage.removeItem('visitor_host');
                setStatus('idle');
                setName('');
                setHostEmail('');
             }} className="text-xs text-red-600 font-bold hover:underline">
                 Log Out / Start Over
             </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'submitted_out') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center animate-scale-in">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <h2 className="text-2xl font-extrabold text-gray-800 mb-2">You're Checked Out!</h2>
          <p className="text-gray-600 mb-6 font-medium">Thank you for visiting Aetheria. Have a great day!</p>
          <button onClick={() => setStatus('idle')} className="mt-6 text-sm text-blue-600 font-bold hover:underline">Back to Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="ambient-bg"></div>
      
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl max-w-md w-full overflow-hidden z-10 border border-white/20">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <h1 className="text-3xl font-extrabold relative z-10 tracking-tight">Client Portal</h1>
          <p className="text-blue-100 text-sm mt-2 relative z-10 font-medium">Welcome to Aetheria.</p>
        </div>
        
        <div className="flex border-b border-gray-100">
          <button 
            type="button"
            onClick={() => setMode('in')}
            className={`flex-1 py-4 text-sm font-bold transition-colors ${mode === 'in' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Check In
          </button>
          <button 
            type="button"
            onClick={() => setMode('out')}
            className={`flex-1 py-4 text-sm font-bold transition-colors ${mode === 'out' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Check Out
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Full Name</label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <UserIcon className="w-5 h-5" />
              </div>
              <input 
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all font-medium text-gray-800"
                placeholder="Jane Doe"
              />
            </div>
          </div>

          {mode === 'in' && (
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all font-medium text-gray-800"
                placeholder="jane@example.com"
              />
            </div>
          )}

          {mode === 'in' && (
            <>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Who are you meeting with?</label>
                <select 
                  value={hostEmail}
                  onChange={e => setHostEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all font-medium text-gray-800 appearance-none"
                >
                  <option value="" disabled>Select a Host</option>
                  {employees.map(emp => (
                    <option key={emp.email} value={emp.email}>{emp.name} ({emp.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Purpose of Visit</label>
                <select 
                  value={purpose}
                  onChange={e => setPurpose(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all font-medium text-gray-800 appearance-none"
                >
                  <option value="Interview">Interview</option>
                  <option value="Client Meeting">Client Meeting</option>
                  <option value="Delivery">Delivery</option>
                  <option value="Personal Visit">Personal Visit</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full text-white py-4 rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 mt-4 ${mode === 'in' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-blue-500/30' : 'bg-gradient-to-r from-gray-700 to-gray-900 hover:shadow-gray-500/30'}`}
          >
            {loading ? 'Processing...' : mode === 'in' ? 'Check In' : 'Check Out'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default VisitorCheckIn;
