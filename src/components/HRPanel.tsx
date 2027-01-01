import React from 'react';
import { UserProfile } from '../types';
import UserManagement from './UserManagement';
import PayrollReport from './PayrollReport';
import LeaveApplication from './LeaveApplication';
import Recruitment from './Recruitment';
import Onboarding from './Onboarding';
import { SystemSettings } from './SystemSettings';
import { QuickAttendanceWidget } from './QuickAttendanceWidget';

interface HRPanelProps {
    currentUser: UserProfile;
    notifications: any[];
    addNotification: (msg: string, type: 'success' | 'error' | 'info') => void;
    onNavigate?: (view: string) => void;
}

const HRPanel: React.FC<HRPanelProps> = ({ currentUser, notifications, addNotification, onNavigate }) => {
    const [currentView, setCurrentView] = React.useState('Overview');

    const [employees, setEmployees] = React.useState<any[]>([]); // Dynamic state instead of hardcoded

    React.useEffect(() => {
        fetch('/api/hrms/employees')
            .then(res => res.text())
            .then(text => {
                try {
                    const data = text ? JSON.parse(text) : {};
                    setEmployees(data.employees || []);
                } catch (e) {
                    console.error('HRPanel JSON parse error', e);
                }
            })
            .catch(err => console.error('Failed to load employees', err));
    }, []);

    const renderContent = () => {
        switch (currentView) {
            case 'Overview':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                        <div className="bg-white p-6 rounded-2xl shadow-lg border-l-4 border-purple-500">
                            <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <button onClick={() => setCurrentView('Recruitment')} className="p-4 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition">
                                    Job Postings
                                </button>
                                <button onClick={() => setCurrentView('Payroll')} className="p-4 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition">
                                    Run Payroll
                                </button>
                                <button onClick={() => setCurrentView('Employees')} className="p-4 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition">
                                    Employee Directory
                                </button>
                                <button onClick={() => setCurrentView('Onboarding')} className="p-4 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition">
                                    Onboarding Tasks
                                </button>
                            </div>
                        </div>
                    </div>
                );
            case 'Employees':
                // Reuse UserManagement but pass restricted props if needed in future
                return <div className="p-6 text-gray-500">Employee Directory (Restricted View) - To be linked</div>;
            case 'Payroll':
                // Payroll is already protected, just rendering it
                return <PayrollReport currentUser={currentUser} users={employees} teams={[]} sessions={[]} />;
            case 'Recruitment':
                return <Recruitment currentUser={currentUser} />;
            case 'Onboarding':
                return <Onboarding currentUser={currentUser} employees={employees} />;
            case 'System Settings':
                return <SystemSettings onBack={() => setCurrentView('Overview')} />;
            default:
                return <div>Select a module</div>;
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-50">
            <div className="bg-white px-6 py-4 shadow-sm border-b flex justify-between items-center">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    HR Portal
                </h1>
                <div className="flex gap-2">
                    {['Overview', 'Employees', 'Payroll', 'Recruitment', 'Onboarding', 'System Settings'].map(item => (
                        <button
                            key={item}
                            onClick={() => setCurrentView(item)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${currentView === item
                                ? 'bg-purple-600 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            </div>
            <div className="flex-1 overflow-auto p-6">
                <QuickAttendanceWidget currentUser={currentUser} onNavigate={onNavigate} />
                {renderContent()}
            </div>
        </div>
    );
};

export default HRPanel;
