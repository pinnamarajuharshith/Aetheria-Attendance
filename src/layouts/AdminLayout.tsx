import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { UserProfile } from '../types';

interface AdminLayoutProps {
    children: React.ReactNode;
    user: UserProfile;
    currentView: string;
    onNavigate: (view: string) => void;
    onLogout: () => void;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({
    children, user, currentView, onNavigate, onLogout
}) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div 
            className="flex flex-col bg-[#F3F4F6] overflow-hidden font-sans text-gray-900"
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#F3F4F6', zIndex: 10 }}
        >
            <Header user={user} onLogout={onLogout} onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />

            <div className="flex flex-1 overflow-hidden relative">
                <Sidebar
                    currentView={currentView}
                    onNavigate={onNavigate}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                    userRole={user.role}
                    userAvatar={user.avatar_url || user.avatar}
                    onLogout={onLogout}
                />
                <main className="flex-1 relative overflow-y-auto overflow-x-hidden flex flex-col w-full">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
