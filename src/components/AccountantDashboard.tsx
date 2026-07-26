import React from 'react';
import { ChartBarIcon, ClipboardIcon, ClockIcon } from './Icons';
import { QuickAttendanceWidget } from './QuickAttendanceWidget';

interface AccountantDashboardProps {
    onNavigate: (view: string) => void;
    currentUser?: any;
}

const AccountantDashboard: React.FC<AccountantDashboardProps> = ({ onNavigate, currentUser }) => {
    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Accountant Dashboard</h1>
                    <p className="text-gray-500 mt-1">Manage payroll, review travel claims, and process billable hours.</p>
                </div>
            </div>

            {/* Quick Attendance & Live Location Tracking Widget */}
            <QuickAttendanceWidget currentUser={currentUser} onNavigate={onNavigate} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <button onClick={() => onNavigate('Payroll')} className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all hover:-translate-y-1 text-left flex flex-col group cursor-pointer">
                    <div className="p-3 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors w-min mb-4">
                        <ClipboardIcon className="w-8 h-8 text-[#004F8F]" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">Payroll Management</h2>
                    <p className="text-gray-500 text-sm mt-2 font-medium">Manage employee salaries, view reports, and process adjustments pending admin approval.</p>
                </button>

                <button onClick={() => onNavigate('Travel Claims')} className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all hover:-translate-y-1 text-left flex flex-col group cursor-pointer">
                    <div className="p-3 bg-green-50 rounded-xl group-hover:bg-green-100 transition-colors w-min mb-4">
                        <ChartBarIcon className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">Travel Claims</h2>
                    <p className="text-gray-500 text-sm mt-2 font-medium">Process travel claims that have been approved by Managers and Admins.</p>
                </button>

                <button onClick={() => onNavigate('Timesheets')} className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all hover:-translate-y-1 text-left flex flex-col group cursor-pointer">
                    <div className="p-3 bg-purple-50 rounded-xl group-hover:bg-purple-100 transition-colors w-min mb-4">
                        <ClockIcon className="w-8 h-8 text-purple-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">Timesheets</h2>
                    <p className="text-gray-500 text-sm mt-2 font-medium">Review employee timesheets and calculate billable hours.</p>
                </button>
            </div>
        </div>
    );
};

export default AccountantDashboard;
