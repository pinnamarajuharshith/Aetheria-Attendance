import React from 'react';
import { ShieldIcon } from './Icons';

interface PendingApprovalScreenProps {
  onSignOut: () => void;
  userName: string;
}

const PendingApprovalScreen: React.FC<PendingApprovalScreenProps> = ({ onSignOut, userName }) => {
  return (
    <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="ambient-bg"></div>
      
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl max-w-md w-full p-8 text-center relative z-10 border border-white/20">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
          <ShieldIcon className="w-10 h-10 text-blue-600" />
        </div>
        
        <h2 className="text-2xl font-extrabold text-gray-800 mb-2">Pending Admin Approval</h2>
        <p className="text-gray-600 mb-6 font-medium">
          Welcome, {userName}! Your account has been successfully created, but it requires administrator verification before you can access the system.
        </p>

        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl text-sm font-bold shadow-sm flex flex-col items-center justify-center gap-2 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></div>
            Current Status: Waiting
          </div>
          <span className="text-xs font-normal opacity-80 text-center">
            Admins have been notified of your registration. Please check back later.
          </span>
        </div>

        <button 
          onClick={onSignOut}
          className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default PendingApprovalScreen;
