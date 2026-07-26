import React from 'react';
import Dashboard from './Dashboard';
import { UserProfile } from '../types';

interface CEODashboardProps {
    currentUser: UserProfile;
    employees: any[];
    onNavigate?: (view: string) => void;
}

const CEODashboard: React.FC<CEODashboardProps> = ({ currentUser, employees, onNavigate }) => {
    return (
        <div className="relative">
            {/* CEO Overlay Banner - Optional branding */}
            <div className="bg-gray-900 text-white px-6 py-2 flex justify-between items-center text-sm shadow-md">
                <span className="font-mono text-amber-400">★ CEO VIEW MODE</span>
                <span>Executive Overview</span>
            </div>

            {/* Reuse Standard Dashboard but we can act as Super Admin read-only effectively */}
            <Dashboard currentUser={currentUser} employees={employees} onNavigate={onNavigate} />
        </div>
    );
};

export default CEODashboard;
