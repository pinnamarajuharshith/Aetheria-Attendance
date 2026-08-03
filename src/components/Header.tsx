import React, { useState, useEffect } from 'react';
import { PowerIcon, MenuIcon } from './Icons';
import { UserProfile } from '../types';
import { supabase } from '../supabaseClient';

const BellIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
  </svg>
);

interface HeaderProps {
  user: UserProfile;
  onLogout: () => void;
  onMenuClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout, onMenuClick }) => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [saasConfig, setSaasConfig] = useState({ company_name: '', company_logo: '' });

  useEffect(() => {
    fetch('/api/settings/saas')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSaasConfig({
            company_name: data.company_name,
            company_logo: data.company_logo
          });
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!user) return;
    const fetchNotifications = async () => {
      try {
        const res = await fetch(`/api/notifications/pending/${user.email}`);
        if (!res.ok) throw new Error('Failed to fetch notifications');
        const data = await res.json();
        
        if (data && Array.isArray(data)) {
          const relevant = data;
          
          setNotifications(relevant);

          // Track shown notifications to avoid spamming alerts
          const shownIdsStr = localStorage.getItem('shown_notifications') || '[]';
          let shownIds: string[] = [];
          try { shownIds = JSON.parse(shownIdsStr); } catch (e) {}

          let isUpdated = false;

          relevant.forEach((n: any) => {
            if (!n.is_read && !shownIds.includes(n.id)) {
              shownIds.push(n.id);
              isUpdated = true;

              // Display all unread notifications that haven't been shown locally yet
              // (shownIds tracking prevents duplicate alerts)
                // 1. Chrome Desktop/Web Notification
                if ('Notification' in window) {
                  console.log('Notification API supported. Permission is:', Notification.permission);
                  if (Notification.permission === 'granted') {
                    console.log('Triggering Chrome notification for:', n.title);
                    const title = n.title || 'Aetheria OS Alert';
                    const options = {
                      body: n.message || 'You have a new system update.',
                      icon: '/pwa-192x192.png',
                      tag: n.id,
                    };
                    
                    if (navigator.serviceWorker) {
                      navigator.serviceWorker.getRegistration().then((reg) => {
                        if (reg) {
                           reg.showNotification(title, options);
                        } else {
                           new Notification(title, options);
                        }
                      }).catch((e) => {
                         console.error('Service worker notification failed, falling back:', e);
                         new Notification(title, options);
                      });
                    } else {
                      new Notification(title, options);
                    }
                  } else {
                    console.log('Notification permission not granted, cannot show Chrome alert.');
                  }
                } else {
                  console.log('Notification API not supported in this browser.');
                }
                
                // 2. Android Native Bridge Notification
                if (typeof window !== 'undefined' && (window as any).AndroidApp && (window as any).AndroidApp.showNotification) {
                  (window as any).AndroidApp.showNotification(n.title || 'Aetheria OS Alert', n.message || 'You have a new system update.');
                }
            }
          });

          if (isUpdated) {
              // Keep only the last 100 to avoid localStorage bloat
              if (shownIds.length > 100) shownIds = shownIds.slice(shownIds.length - 100);
              localStorage.setItem('shown_notifications', JSON.stringify(shownIds));
          }
        }
      } catch (err) {
        console.error('Error fetching notifications:', err);
      }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000); // poll every 15s
    return () => clearInterval(interval);
  }, [user]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/mark-read/${id}`, { method: 'POST' });
    } catch (e) {
      console.error('Failed to mark notification as read:', e);
    }
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  return (
    <header className="h-16 w-full shrink-0 bg-blue-900 text-white flex items-center justify-between px-4 shadow-md z-50 relative" style={{ backgroundColor: '#004F8F' }}>
      <div className="flex items-center gap-3">
        {saasConfig.company_logo ? (
          <img src={saasConfig.company_logo} alt="Logo" className="h-8 w-auto object-contain rounded" />
        ) : (
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shadow-inner backdrop-blur-sm border border-white/20">
            <span className="font-bold text-xl text-white">
              {saasConfig.company_name ? saasConfig.company_name.charAt(0).toUpperCase() : 'S'}
            </span>
          </div>
        )}
        <div className="hidden sm:flex flex-col">
          <h1 className="text-xl font-bold tracking-tight leading-none">
            Aetheria Attendance
          </h1>
          <span className="text-xs text-blue-200 mt-1 uppercase">
            {saasConfig.company_name || 'Enterprise'}
          </span>
        </div>
        <button className="lg:hidden ml-2" onClick={onMenuClick}>
          <MenuIcon />
        </button>
      </div>

      <div className="flex items-center gap-4">
        
        {/* Notification Bell */}
        <div className="relative">
          <button 
            onClick={() => {
              setShowDropdown(!showDropdown);
              if ('Notification' in window && Notification.permission === 'default') {
                ('Notification' in window ? Notification.requestPermission() : Promise.resolve('denied')).catch(console.error);
              }
            }}
            className="p-2 hover:bg-blue-800 rounded-full transition-colors text-blue-100 hover:text-white relative"
          >
            <BellIcon />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#004F8F]"></span>
            )}
          </button>
          
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden text-gray-800">
              <div className="p-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <span className="font-semibold text-sm">Notifications</span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500">No new notifications</div>
                ) : (
                  notifications.map(notif => (
                    <div 
                      key={notif.id} 
                      onClick={() => markAsRead(notif.id)}
                      className={`p-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors ${!notif.is_read ? 'bg-blue-50/30' : ''}`}
                    >
                      <p className="text-xs font-semibold text-gray-800">{notif.title}</p>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">{notif.message}</p>
                      <p className="text-[10px] text-gray-400 mt-1">{new Date(notif.created_at).toLocaleString()}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 text-right">
          <div className="hidden md:block">
            <p className="text-sm font-semibold leading-none">{user.name}</p>
            <p className="text-xs text-blue-200 leading-none mt-1">{user.role}</p>
          </div>
          <img
            src={user.avatar_url || user.avatar || '/aetheria_logo.png'}
            onError={(e) => { (e.target as HTMLImageElement).src = '/aetheria_logo.png'; }}
            alt="User"
            className="w-10 h-10 rounded-full border-2 border-white/20 object-cover"
          />
        </div>
        <div className="h-8 w-px bg-blue-800 mx-1"></div>
        <button
          onClick={onLogout}
          className="p-2 hover:bg-blue-800 rounded-full transition-colors text-blue-100 hover:text-white"
          title="Logout"
        >
          <PowerIcon />
        </button>
      </div>
    </header>
  );
};

export default Header;
