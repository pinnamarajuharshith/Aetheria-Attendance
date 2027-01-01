import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { UserIcon } from './Icons';

export const PendingApprovalsWidget = ({ onNotify }: { onNotify?: (msg: string, type: 'success' | 'error') => void }) => {
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').eq('approval_status', 'Pending');
    if (data) setPendingUsers(data);
    setLoading(false);
  };

  const handleAction = async (id: string, email: string, action: 'Approved' | 'Rejected') => {
    try {
      const { error } = await supabase.from('profiles').update({ approval_status: action }).eq('id', id);
      if (error) throw error;
      
      setPendingUsers(prev => prev.filter(u => u.id !== id));
      
      if (onNotify) {
        onNotify(`User ${action.toLowerCase()} successfully`, 'success');
      }

      // Notify the user
      await supabase.from('notifications').insert([{
        user_id: email || id,
        type: 'Account Status',
        title: `Account ${action}`,
        message: `Your account has been ${action.toLowerCase()} by the administrator.`,
        link: '/',
        is_read: false
      }]);
    } catch (err: any) {
      if (onNotify) onNotify(`Failed to ${action.toLowerCase()} user: ` + err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 animate-pulse mb-8">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="h-20 bg-gray-100 rounded mb-2"></div>
      </div>
    );
  }

  if (pendingUsers.length === 0) {
    return null; // Don't show widget if no one is pending
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-yellow-300 relative overflow-hidden mb-8">
      <div className="absolute top-0 left-0 w-1 h-full bg-yellow-400"></div>
      
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-gray-800 flex items-center gap-2">
          <span className="relative flex h-3 w-3 mr-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
          </span>
          Pending Approvals ({pendingUsers.length})
        </h3>
        <button onClick={fetchPending} className="text-sm text-blue-600 hover:underline">Refresh</button>
      </div>

      <div className="space-y-3 max-h-60 overflow-y-auto custom-scrollbar pr-2">
        {pendingUsers.map(user => (
          <div key={user.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-gray-50 border border-gray-100 rounded-lg gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                {user.avatar && user.avatar.length > 5 ? (
                  <img src={user.avatar} className="w-10 h-10 rounded-full object-cover" alt="" />
                ) : (
                  <UserIcon className="w-5 h-5" />
                )}
              </div>
              <div>
                <h4 className="font-bold text-gray-800 text-sm">{user.name || user.email}</h4>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
            </div>
            
            <div className="flex gap-2 w-full sm:w-auto">
              <button 
                onClick={() => handleAction(user.id, user.email, 'Approved')}
                className="flex-1 sm:flex-none px-3 py-1.5 bg-green-100 text-green-700 hover:bg-green-200 font-semibold rounded text-xs transition-colors"
              >
                Approve
              </button>
              <button 
                onClick={() => handleAction(user.id, user.email, 'Rejected')}
                className="flex-1 sm:flex-none px-3 py-1.5 bg-red-100 text-red-700 hover:bg-red-200 font-semibold rounded text-xs transition-colors"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
