import React, { useState, useEffect } from 'react';
import AnnouncementBoard from './AnnouncementBoard';
import MapVisualizer from './MapVisualizer';
import MoodWidget from './MoodWidget';
import { QuickAttendanceWidget } from './QuickAttendanceWidget';
import { supabase } from '../supabaseClient';
import { UserIcon, MapPinIcon, ClockIcon, CheckCircleIcon } from './Icons';
import { Server as ServerIcon } from 'lucide-react';

import { Employee } from '../types';

interface DashboardProps {
  employees: Employee[];
  currentUser: any;
  onNavigate?: (view: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ employees, currentUser, onNavigate }) => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeToday: 0,
    onLeave: 0,
    pendingRequests: 0
  });

  const [saasSettings, setSaasSettings] = useState({ saas_enabled: false, gateway_url: '#' });

  useEffect(() => {
    calculateStats();
    fetchSaasSettings();
  }, [employees]);

  const fetchSaasSettings = async () => {
    try {
      const res = await fetch('/api/settings/saas');
      const data = await res.json();
      if (data.success) {
        setSaasSettings(data);
      }
    } catch (err) {
      console.error('Failed to load SaaS settings', err);
    }
  };

  const calculateStats = async () => {
    // Mock stats calculation or fetch from DB
    // For now, using passed employees prop
    const active = employees.filter(e => e.status === 'Checked In').length;
    const leave = employees.filter(e => e.status === 'Leave').length;

    // Fetch pending requests count (e.g., leave requests)
    const { count } = await supabase
      .from('leave_requests')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Pending');

    setStats({
      totalEmployees: employees.length,
      activeToday: active,
      onLeave: leave,
      pendingRequests: count || 0
    });
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto h-full">
      {/* Welcome & Mood Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Welcome back, {currentUser.name.split(' ')[0]}! 👋</h1>
          <p className="text-gray-500 mt-1">Here's what's happening at {currentUser.company} today.</p>
        </div>
        <div className="w-full md:w-auto">
          <MoodWidget user={currentUser} />
        </div>
      </div>

      {/* Quick Attendance & Live Location Tracking Widget */}
      <QuickAttendanceWidget currentUser={currentUser} onNavigate={onNavigate} />

      {/* Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser?.role || '') ? (
          <>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Employees</p>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{stats.totalEmployees}</h3>
              </div>
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-[#004F8F] dark:text-blue-400">
                <UserIcon className="w-6 h-6" />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Active Today</p>
                <h3 className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.activeToday}</h3>
              </div>
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg text-green-600 dark:text-green-400">
                <CheckCircleIcon className="w-6 h-6" />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">On Leave</p>
                <h3 className="text-2xl font-bold text-orange-600 dark:text-orange-400">{stats.onLeave}</h3>
              </div>
              <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-orange-600 dark:text-orange-400">
                <ClockIcon className="w-6 h-6" />
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Pending Requests</p>
                <h3 className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.pendingRequests}</h3>
              </div>
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-purple-600 dark:text-purple-400">
                <MapPinIcon className="w-6 h-6" />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">My Status</p>
                <h3 className="text-2xl font-bold text-green-600">{currentUser.status || 'Absent'}</h3>
              </div>
              <div className="p-3 bg-green-50 rounded-lg text-green-600">
                <CheckCircleIcon className="w-6 h-6" />
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">My Role</p>
                <h3 className="text-lg font-bold text-gray-800">{currentUser.role}</h3>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg text-[#004F8F]">
                <UserIcon className="w-6 h-6" />
              </div>
            </div>
            
            {/* SaaS Gateway Access Button */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between col-span-1 md:col-span-2 lg:col-span-1">
              <div>
                <p className="text-sm text-gray-500 mb-1">External Tools</p>
                <a 
                  href={saasSettings.gateway_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#004F8F] text-white font-medium rounded-lg hover:bg-blue-800 transition-colors"
                >
                  <ServerIcon className="w-5 h-5" />
                  Login to SaaS
                </a>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Employee Quick Actions Center */}
      {!['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser?.role || '') && (
        <div className="mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Employee Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            <button 
              onClick={() => onNavigate && onNavigate('Leave')}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center gap-3 hover:shadow-md hover:border-[#004F8F]/30 transition-all group"
            >
              <div className="p-3 bg-orange-50 text-orange-600 rounded-full group-hover:scale-110 transition-transform">
                <ClockIcon className="w-6 h-6" />
              </div>
              <span className="font-semibold text-gray-700">Apply Leave</span>
            </button>
            <button 
              onClick={() => onNavigate && onNavigate('Task')}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center gap-3 hover:shadow-md hover:border-[#004F8F]/30 transition-all group"
            >
              <div className="p-3 bg-purple-50 text-purple-600 rounded-full group-hover:scale-110 transition-transform">
                <MapPinIcon className="w-6 h-6" />
              </div>
              <span className="font-semibold text-gray-700">My Tasks</span>
            </button>
            <button 
              onClick={() => onNavigate && onNavigate('Travel Claims')}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center gap-3 hover:shadow-md hover:border-[#004F8F]/30 transition-all group"
            >
              <div className="p-3 bg-green-50 text-green-600 rounded-full group-hover:scale-110 transition-transform">
                <CheckCircleIcon className="w-6 h-6" />
              </div>
              <span className="font-semibold text-gray-700">Travel Claims</span>
            </button>
            <button 
              onClick={() => onNavigate && onNavigate('HelpDesk')}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center gap-3 hover:shadow-md hover:border-[#004F8F]/30 transition-all group"
            >
              <div className="p-3 bg-blue-50 text-[#004F8F] rounded-full group-hover:scale-110 transition-transform">
                <UserIcon className="w-6 h-6" />
              </div>
              <span className="font-semibold text-gray-700">Help Desk</span>
            </button>
            <button 
              onClick={() => onNavigate && onNavigate('Polls')}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center gap-3 hover:shadow-md hover:border-[#004F8F]/30 transition-all group"
            >
              <div className="p-3 bg-pink-50 text-pink-600 rounded-full group-hover:scale-110 transition-transform">
                <CheckCircleIcon className="w-6 h-6" />
              </div>
              <span className="font-semibold text-gray-700">Polls</span>
            </button>
            <button 
              onClick={() => onNavigate && onNavigate('LMS')}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center gap-3 hover:shadow-md hover:border-[#004F8F]/30 transition-all group"
            >
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full group-hover:scale-110 transition-transform">
                <MapPinIcon className="w-6 h-6" />
              </div>
              <span className="font-semibold text-gray-700">LMS</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Section - Only for Admins */}
        {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser?.role || '') && (
          <div className="lg:col-span-2 h-[500px] bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-700 flex items-center gap-2">
                <MapPinIcon className="w-5 h-5 text-[#004F8F]" /> Live Employee Tracking
              </h3>
              <span className="text-xs text-gray-500">Real-time updates</span>
            </div>
            <div className="flex-1 relative">
              <MapVisualizer employees={employees} />
            </div>
          </div>
        )}

        {/* Announcements Section - Takes full width if not admin, else 1 col */}
        <div className={`${['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser?.role || '') ? 'lg:col-span-1' : 'lg:col-span-3'} h-[500px]`}>
          <AnnouncementBoard isAdmin={['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser?.role || '')} limit={5} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
