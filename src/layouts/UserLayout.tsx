import React, { useEffect } from 'react';
import { MapPinIcon, UserIcon, LeaveIcon } from '../components/Icons';
import { UserProfile } from '../types';

interface UserLayoutProps {
    children: React.ReactNode;
    user: UserProfile;
    currentView: string;
    onNavigate: (view: string) => void;
    onLogout: () => void;
}

const UserLayout: React.FC<UserLayoutProps> = ({
    children, user, currentView, onNavigate, onLogout
}) => {
    useEffect(() => {
        if (!navigator.geolocation) return;

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                if (user.id) {
                    fetch('/api/location/update', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ user_id: user.id, latitude, longitude, accuracy: position.coords.accuracy })
                    }).catch(console.error);
                }
            },
            (err) => console.error("Employee Background Location Error:", err),
            { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, [user.id]);

    const navItems = [
        { id: 'Face Attendance', icon: '📸', label: 'Attendance' },
        // Only show Live Tracking for Super Admin
        ...(user.role === 'Super Admin' ? [{ id: 'Live Tracking', icon: <MapPinIcon />, label: 'Track' }] : []),
        { id: 'Task', icon: '📋', label: 'Tasks' },
        { id: 'Correction', icon: '⏱️', label: 'Fix Time' },
        { id: 'Leave', icon: <LeaveIcon />, label: 'Leave' },
        { id: 'Chat', icon: '💬', label: 'Chat' },
        { id: 'AI Twin', icon: '🤖', label: 'AI Twin' },
        { id: 'Account', icon: <UserIcon />, label: 'Profile' },
    ];

    return (
        <div className="flex flex-col h-screen bg-gray-50 font-sans text-gray-900">
            {/* Mobile Header */}
            <div className="bg-brand-primary text-white p-4 shadow-md flex justify-between items-center z-10">
                <div>
                    <h1 className="font-bold text-lg">Aetheria Presence</h1>
                    <p className="text-xs opacity-80">Welcome, {user.name}</p>
                </div>
                <button onClick={onLogout} className="text-xs bg-white/20 px-3 py-1 rounded-full">
                    Logout
                </button>
            </div>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
                {children}
            </main>

            {/* Bottom Navigation */}
            <div className="bg-white border-t border-gray-200 pb-safe">
                <div className="flex justify-around items-center h-16">
                    {navItems.map((item) => {
                        const isActive = currentView === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                className={`flex flex-col items-center justify-center w-full h-full transition-colors ${isActive ? 'text-brand-primary' : 'text-gray-400'
                                    }`}
                            >
                                <div className={`mb-1 text-xl ${isActive ? 'scale-110' : ''} transition-transform`}>
                                    {item.icon}
                                </div>
                                <span className="text-[10px] font-medium">{item.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default UserLayout;

