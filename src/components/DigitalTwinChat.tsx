import React, { useState, useEffect, useRef } from "react";
import { Brain, Sparkles, Server, Zap, Database, Search, Settings, ExternalLink, Moon, User as UserIcon, Send, Clock, Plus, CheckCircle, Activity, ChevronRight, MessageSquare, History, FileText, Folder, AlertTriangle, Users, ChevronDown, Paperclip, Mic, Menu } from "lucide-react";
import { supabase } from '../supabaseClient';
import { sendNotification } from '../utils/notificationUtils';

type ChatHistory = { id: string, title: string, messages: any[] };

const INITIAL_MESSAGES = [
  {
    role: "assistant",
    content: "Good morning. I am your Aetheria Digital Twin with full organizational context. How can I assist you today?",
  },
];

const BACKGROUNDS = [
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070"
];

export default function DigitalTwinWorkspace({
  userRole = 'Employee',
  userId = 'default',
  attendanceSessions = [],
  tasks = [],
  employees = []
}: {
  userRole?: string,
  userId?: string,
  attendanceSessions?: any[],
  tasks?: any[],
  employees?: any[]
}) {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [input, setInput] = useState("");
    const [currentBg, setCurrentBg] = useState(0);
    const [isListening, setIsListening] = useState(false);

    const handleMicClick = () => {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert('Speech recognition is not supported in this browser.');
        return;
      }
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
      };
      recognition.onend = () => setIsListening(false);
      recognition.start();
    };

  const [typing, setTyping] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  const [ollamaModels, setOllamaModels] = useState<string[]>(['Synapse 0.11']);
  const [selectedModel, setSelectedModel] = useState<string>('Synapse 0.11');
  const [blurLevel, setBlurLevel] = useState<number>(40);
  const [isSidebarOpen, setIsSidebarOpen] = useState(typeof window !== 'undefined' ? window.innerWidth > 768 : true);

  // New Features State
  const [flaggedQuestions, setFlaggedQuestions] = useState<any[]>([]);
  const [dailySchedule, setDailySchedule] = useState<any[]>([]);
  const [financeAnomalies, setFinanceAnomalies] = useState<any[]>([]);

  // Computed Widget Data
  const today = new Date().toISOString().split('T')[0];
  const userName = userId.split('@')[0].charAt(0).toUpperCase() + userId.split('@')[0].slice(1);
  const isAdmin = userRole ? userRole.toLowerCase().includes('admin') : false;
  
  // Real Attendance
  const totalEmployees = employees.length;
  const todaySessions = attendanceSessions.filter(s => s.date === today);
  const presentCount = todaySessions.length;
  const currentlyCheckedIn = todaySessions.filter(s => !s.check_out_time).length;

  const mySessions = attendanceSessions.filter(s => s.user_id === userId);
  const myTodaySession = mySessions.find(s => s.date === today);
  const myTotalHours = mySessions.reduce((acc, s) => acc + (s.total_hours ? parseFloat(s.total_hours) : 0), 0).toFixed(1);

  // Doubtful Data (Missing Check-outs from past days or unusually short hours)
  const doubtfulSessions = attendanceSessions.filter(s => 
    (s.date !== today && !s.check_out_time) || 
    (s.total_hours && parseFloat(s.total_hours) < 4)
  );

  // Upcoming Tasks
  const pendingTasks = tasks.filter(t => t.status !== 'Completed' && t.status !== 'Done');
  const myPendingTasks = pendingTasks.filter(t => t.assigned_to === userName || t.assigned_to === userId);

  useEffect(() => {
    loadChatHistory();
    
    fetch('/api/ollama/tags')
      .then(res => res.json())
      .then(data => {
        if (data && data.models) {
          setOllamaModels(data.models.map((m: any) => m.name));
          if (data.models.length > 0) setSelectedModel(data.models[0].name);
        }
      })
      .catch(err => console.log('Ollama not reachable', err));

    // Fetch New Widget Data
    if (isAdmin) {
      fetch('/api/ceo-twin/flagged').then(r => r.json()).then(setFlaggedQuestions).catch(console.error);
      fetch('/api/ceo-twin/finance').then(r => r.json()).then(setFinanceAnomalies).catch(console.error);
    }
    fetch(`/api/ceo-twin/schedule?userId=${userId}`).then(r => r.json()).then(setDailySchedule).catch(console.error);
  }, [userId, isAdmin]);
  
  const loadChatHistory = async () => {
    try {
      const res = await fetch(`/api/ceo-twin/chats?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setChatHistory(data);
      }
    } catch(err) { console.error(err); }
  };

  const loadChat = (chat: ChatHistory) => {
    setActiveChatId(chat.id);
    setMessages(chat.messages && chat.messages.length > 0 ? chat.messages : INITIAL_MESSAGES);
  };
  
  const newChat = () => {
    setActiveChatId(null);
    setMessages(INITIAL_MESSAGES);
  };

  const sendMessage = async (textOverride?: any) => {
    const textToSend = typeof textOverride === 'string' ? textOverride : input;
    if (!textToSend.trim()) return;
    
    const userMsg = { role: "user", content: textToSend };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    if (typeof textOverride !== 'string') setInput("");
    setTyping(true);
    
    let currentChatId = activeChatId;
    
    try {
      const saveRes = await fetch('/api/ceo-twin/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, title: userMsg.content.substring(0, 30) + '...', messages: newMessages, chatId: currentChatId })
      });
      if (saveRes.ok) {
        const saveData = await saveRes.json();
        if (!currentChatId) {
          currentChatId = saveData.id;
          setActiveChatId(currentChatId);
          loadChatHistory();
        }
      }
    } catch(e) { console.error(e); }
    
    try {
      const res = await fetch('/api/ceo-twin/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userRole, userId, prompt: userMsg.content, mode: 'briefing', model: selectedModel })
      });
      const data = await res.json();
      const botMsg = { role: "assistant", content: data.response || "No response received." };
      const updatedMessages = [...newMessages, botMsg];
      setMessages(updatedMessages);

      // Send silent notification to user 
      await sendNotification(userId, 'AI Assistant', 'Synapse AI has replied to your query.', 'info');

      if (currentChatId) {
        fetch('/api/ceo-twin/chats', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, messages: updatedMessages, chatId: currentChatId })
        });
      }
    } catch (e) {
      setMessages(m => [...m, { role: "assistant", content: "Error communicating with AI Brain." }]);
    } finally {
      setTyping(false);
    }
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, typing]);

  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div 
      className="relative w-full h-screen overflow-hidden text-slate-100 font-sans"
      style={{
        backgroundImage: `url($($){BACKGROUNDS[currentBg]})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Heavy Blur Overlay */}
      <div className="absolute inset-0 bg-slate-900/60" style={{ backdropFilter: `blur(${blurLevel}px)` }} />

      {/* Main App Container */}
      <div className="relative flex h-full w-full z-10">
        
        {/* Sidebar */}
        {isSidebarOpen && (
        <div className="absolute md:relative z-40 w-[280px] h-full flex flex-col bg-slate-900/90 md:bg-black/30 border-r border-white/5 backdrop-blur-xl p-4 shadow-2xl">
          
          <div className="flex items-center gap-2 mb-8 text-white font-semibold text-lg tracking-wide px-2">
            <Brain className="text-blue-400 drop-shadow-md" size={22} />
            <span>Aetheria AI</span>
          </div>

          <button 
            onClick={newChat}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 shadow-sm transition-all text-sm font-medium mb-8"
          >
            <Plus size={16} /> New Chat
          </button>

          <div className="flex-1 overflow-y-auto space-y-6 custom-scrollbar">
            
            {/* Quick Links */}
            <div className="space-y-1">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-3">Menu</div>
              <button onClick={() => window.location.reload()} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/10 text-white text-sm border border-white/5 hover:bg-white/20 transition">
                <Activity size={16} /> Refresh Dashboard
              </button>
              
              <div className="px-3 py-2.5 mt-2 rounded-lg bg-black/20 border border-white/5">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-slate-300">Background Blur</span>
                  <span className="text-xs font-bold text-white">{blurLevel}px</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="60" 
                  value={blurLevel} 
                  onChange={(e) => setBlurLevel(Number(e.target.value))}
                  className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>

            {/* History */}
            <div className="space-y-1">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-3">History</div>
              {chatHistory.length === 0 ? (
                <div className="text-xs text-slate-500 px-3">No recent chats</div>
              ) : (
                chatHistory.map((chat) => (
                  <button 
                    key={chat.id}
                    onClick={() => loadChat(chat)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${activeChatId === chat.id ? 'bg-blue-500/20 text-blue-100 border border-blue-500/30 shadow-inner' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
                  >
                    <Clock size={14} className="flex-shrink-0 text-slate-400" />
                    <span className="truncate">{chat.title || 'Untitled Session'}</span>
                  </button>
                ))
              )}
            </div>

          </div>

          {/* User Profile / Upgrade Area */}
          <div className="mt-4 pt-4 border-t border-white/10 space-y-4">
            <div className="flex items-center gap-3 px-2 cursor-pointer hover:bg-white/5 p-2 rounded-xl transition">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-sm font-bold shadow-lg text-white">
                {userName.charAt(0)}
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="text-sm font-medium text-white truncate">{userName}</div>
                <div className="text-xs text-slate-400 truncate">{userRole}</div>
              </div>
            </div>
          </div>
          
        </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col relative z-10 h-full">
          <div className="absolute top-4 left-4 z-50">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className="p-2 rounded-xl bg-black/30 text-slate-300 hover:text-white border border-white/10 hover:bg-white/10 transition backdrop-blur-md shadow-lg"
            >
              <Menu size={18} />
            </button>
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center relative p-8 h-full overflow-y-auto">
          
          <div className="w-full max-w-4xl flex flex-col h-full relative z-10">
            
            {/* Header Greeting (Hides when chatting) */}
            {messages.length <= 1 && (
              <div className="flex-1 flex flex-col justify-end pb-8 animate-fade-in-up">
                <h1 className="text-[40px] font-bold mb-2 text-center text-white drop-shadow-lg tracking-tight">
                  {greeting}, {userName}
                </h1>
                <p className="text-slate-300 text-center text-lg drop-shadow-md">How can I help you?</p>
              </div>
            )}

            {/* Chat Area (Visible when active) */}
            {messages.length > 1 && (
              <div ref={chatRef} className="flex-1 overflow-y-auto mb-6 pr-4 space-y-6 custom-scrollbar mt-12 pb-12">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-4 rounded-2xl leading-relaxed text-sm shadow-xl backdrop-blur-md border ${
                      msg.role === 'user' 
                        ? 'bg-blue-600/50 text-white rounded-tr-sm border-blue-400/30' 
                        : 'bg-black/40 text-slate-100 rounded-tl-sm border-white/10'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {typing && (
                  <div className="flex justify-start">
                    <div className="p-4 rounded-2xl bg-black/40 text-slate-400 rounded-tl-sm border border-white/10 backdrop-blur-md flex gap-2 items-center shadow-xl">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s'}} />
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s'}} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Input & Widgets Container */}
            <div className={`w-full flex flex-col gap-6 transition-all duration-700 ease-in-out ${messages.length > 1 ? '' : 'flex-1 justify-start pt-6'}`}>
              
              {/* Input Box */}
              <div className="relative group mx-auto w-full max-w-3xl">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 to-purple-600/20 rounded-3xl blur-md opacity-50 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative bg-black/40 backdrop-blur-2xl border border-white/10 rounded-[20px] p-2 shadow-2xl flex flex-col">
                  
                  {/* Top Bar of Input */}
<button onClick={() => setCurrentBg(p => (p + 1) % BACKGROUNDS.length)} className="text-xs bg-white/10 px-2 py-1 rounded text-white mb-2">Cycle Background</button>

                  <div className="flex items-center justify-between px-3 pt-2 pb-1">
                    <select 
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition border border-white/5 shadow-sm appearance-none outline-none cursor-pointer"
                    >
                      {ollamaModels.map(m => (
                        <option key={m} value={m} className="bg-slate-800">{m}</option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1">
                      <button className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition">
                        <Paperclip size={16} />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition">
                        <Mic size={16} color={isListening ? 'red' : 'currentColor'} onClick={handleMicClick} />
                      </button>
                    </div>
                  </div>

                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="Ask Synapse AI..."
                    className="w-full bg-transparent border-none text-white focus:ring-0 resize-none px-4 py-3 min-h-[60px] text-sm placeholder-slate-400 outline-none"
                  />
                  
                  <div className="absolute bottom-4 right-4">
                     <button 
                        onClick={sendMessage}
                        disabled={!input.trim() || typing}
                        className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-lg transition-all transform active:scale-95"
                      >
                        <Send size={16} />
                      </button>
                  </div>
                </div>
              </div>

              {/* Suggestion Chips */}
              <div className="flex items-center justify-center gap-3 flex-wrap animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button onClick={() => sendMessage("Create an Image")} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black/30 hover:bg-black/50 border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition shadow-sm backdrop-blur-md">
                    <Brain size={14} className="text-purple-400" /> Create Image
                  </button>
                  <button onClick={() => sendMessage("Make a plan")} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black/30 hover:bg-black/50 border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition shadow-sm backdrop-blur-md">
                    <CheckCircle size={14} className="text-green-400" /> Make a plan
                  </button>
                  <button onClick={() => sendMessage("Summarize text")} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black/30 hover:bg-black/50 border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition shadow-sm backdrop-blur-md">
                    <Activity size={14} className="text-blue-400" /> Summarize text
                  </button>
                </div>
              </div>

              {/* Widgets (Only show if initial state) */}
              {messages.length <= 1 && (
                <div className="w-full max-w-4xl mx-auto mt-6 space-y-6">
                  
                  {/* Top Widget Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    
                    {/* Live Attendance / My Attendance */}
                    <div className="p-5 rounded-[20px] bg-black/30 border border-white/10 backdrop-blur-xl shadow-2xl hover:bg-black/40 transition">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">{isAdmin ? "Live Attendance" : "My Attendance"}</span>
                          <ChevronDown size={14} className="text-slate-400" />
                        </div>
                        <Users size={20} className="text-blue-400" />
                      </div>
                      {isAdmin ? (
                        <>
                          <div className="flex items-end gap-3 mb-1">
                            <div className="text-[40px] leading-none font-light text-white">{presentCount}</div>
                            <div className="text-sm text-slate-400 pb-1.5">Present Today</div>
                          </div>
                          <div className="text-xs text-slate-400 flex items-center gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                            {currentlyCheckedIn} actively working right now
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-end gap-3 mb-1">
                            <div className="text-[32px] leading-none font-light text-white">
                              {myTodaySession ? (myTodaySession.check_out_time ? 'Checked Out' : 'Working') : 'Absent'}
                            </div>
                          </div>
                          <div className="text-xs text-slate-400 flex items-center gap-1 mt-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${myTodaySession && !myTodaySession.check_out_time ? 'bg-green-500' : 'bg-slate-500'}`}></div>
                            {myTotalHours} hours logged this week
                          </div>
                        </>
                      )}
                    </div>

                    {/* Doubtful Data & Anomalies / My Productivity */}
                    {isAdmin ? (
                      <div className="p-5 rounded-[20px] bg-black/30 border border-white/10 backdrop-blur-xl shadow-2xl hover:bg-black/40 transition relative overflow-hidden">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-500/10 blur-3xl rounded-full"></div>
                        <div className="flex justify-between items-start mb-4 relative z-10">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">Data Anomalies</span>
                            <Zap size={14} className="text-yellow-400" />
                          </div>
                          <AlertTriangle size={18} className="text-orange-400" />
                        </div>
                        <div className="text-sm text-slate-300 leading-relaxed relative z-10">
                          AI has detected <strong className="text-white">{doubtfulSessions.length}</strong> doubtful attendance records.
                          {doubtfulSessions.length > 0 && (
                            <div className="mt-3 max-h-[120px] overflow-y-auto custom-scrollbar space-y-2 pr-2">
                              {doubtfulSessions.map((s: any) => (
                                <div key={s.id} className="p-2 rounded bg-black/30 border border-white/5 flex flex-col gap-1">
                                  <span className="text-xs font-bold text-white">{s.user_id} ({s.date})</span>
                                  <span className="text-[10px] text-orange-400">
                                    {!s.check_out_time ? 'Missing Check-out' : `Logged only ${s.total_hours} hrs`}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-5 rounded-[20px] bg-black/30 border border-white/10 backdrop-blur-xl shadow-2xl hover:bg-black/40 transition relative overflow-hidden">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full"></div>
                        <div className="flex justify-between items-start mb-4 relative z-10">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">My Productivity</span>
                            <Zap size={14} className="text-yellow-400" />
                          </div>
                          <Activity size={18} className="text-purple-400" />
                        </div>
                        <div className="text-sm text-slate-300 leading-relaxed relative z-10">
                          You have <strong className="text-white">{myPendingTasks.length}</strong> active tasks. Focus on high priority items first.
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Finance & Schedule Row */}
                  {isAdmin && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
                      {/* Finance Anomalies */}
                      <div className="p-5 rounded-[20px] bg-black/30 border border-white/10 backdrop-blur-xl shadow-2xl hover:bg-black/40 transition relative overflow-hidden">
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-red-500/10 blur-3xl rounded-full"></div>
                        <div className="flex justify-between items-start mb-4 relative z-10">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">Finance Anomalies</span>
                          </div>
                          <AlertTriangle size={18} className="text-red-400" />
                        </div>
                        <div className="space-y-3 relative z-10 custom-scrollbar max-h-[140px] overflow-y-auto pr-2">
                          {financeAnomalies.map((anom) => (
                            <div key={anom.id} className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm">
                              <span className="text-xs font-bold text-red-400 mb-1 block">{anom.type} • {anom.severity}</span>
                              <span className="text-slate-200">{anom.desc}</span>
                            </div>
                          ))}
                          {financeAnomalies.length === 0 && <span className="text-slate-400 text-sm">No finance anomalies detected.</span>}
                        </div>
                      </div>

                      {/* My Daily Schedule */}
                      <div className="p-5 rounded-[20px] bg-black/30 border border-white/10 backdrop-blur-xl shadow-2xl hover:bg-black/40 transition relative overflow-hidden">
                        <div className="flex justify-between items-start mb-4 relative z-10">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">My Daily Schedule</span>
                          </div>
                          <Clock size={18} className="text-blue-400" />
                        </div>
                        <div className="space-y-3 relative z-10 custom-scrollbar max-h-[140px] overflow-y-auto pr-2">
                          {dailySchedule.map((evt, i) => (
                            <div key={i} className="flex gap-3 text-sm">
                              <span className="text-blue-400 font-medium whitespace-nowrap">{evt.time}</span>
                              <span className="text-slate-200">{evt.title}</span>
                            </div>
                          ))}
                          {dailySchedule.length === 0 && <span className="text-slate-400 text-sm">Schedule is empty.</span>}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Flagged Questions */}
                  {isAdmin && flaggedQuestions.length > 0 && (
                    <div className="p-5 rounded-[20px] bg-black/30 border border-white/10 backdrop-blur-xl shadow-2xl animate-fade-in-up" style={{ animationDelay: '0.28s' }}>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">Flagged for Review</span>
                          <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-[10px] font-bold">Action Needed</span>
                        </div>
                        <Users size={18} className="text-red-400" />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 custom-scrollbar max-h-[200px] overflow-y-auto pr-2">
                        {flaggedQuestions.map((fq) => (
                          <div key={fq.id} className="p-3 bg-white/5 rounded-xl border border-white/10 text-sm flex flex-col gap-1">
                            <span className="text-xs text-slate-400">Asked by: <strong className="text-blue-400">{fq.user_id}</strong> ({fq.user_role})</span>
                            <span className="text-slate-200">"{fq.question}"</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recent Activity Row */}
                  <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                    <div className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-1">
                      <Clock size={14} /> Upcoming Tasks <ChevronDown size={14} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(isAdmin ? pendingTasks : myPendingTasks).slice(0, 3).map((t, idx) => (
                        <div key={idx} className="p-4 rounded-[16px] bg-black/30 border border-white/10 backdrop-blur-xl hover:bg-white/10 transition cursor-pointer shadow-lg">
                          <div className="flex items-center gap-2 mb-2 text-slate-400">
                            <CheckCircle size={14} />
                            <span className="text-xs">{t.status}</span>
                          </div>
                          <div className="text-sm font-medium text-white mb-1 truncate">{t.title}</div>
                          <div className="text-xs text-slate-400">Assigned: {t.assigned_to}</div>
                        </div>
                      ))}
                      {(isAdmin ? pendingTasks : myPendingTasks).length === 0 && (
                        <div className="col-span-3 p-4 rounded-[16px] bg-black/20 border border-white/5 text-center text-sm text-slate-400">
                          No pending tasks!
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              )}

            </div>

          </div>

        </div>

      </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
        
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
        }
      `}} />
    </div>
  );
}

