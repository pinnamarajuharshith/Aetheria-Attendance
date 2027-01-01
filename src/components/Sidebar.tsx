import React from 'react';
import {
  DashboardIcon, UserIcon, MapPinIcon, ClipboardIcon, LeaveIcon,
  SearchIcon, PowerIcon, FilterIcon, ShieldIcon, HomeIcon, ClockIcon,
  LifebuoyIcon, AcademicCapIcon, CheckCircleIcon, BriefcaseIcon, StarIcon,
  CalendarIcon, ArchiveIcon, DocumentIcon, ChartBarIcon, BellIcon, LocationIcon,
  MonitorIcon
} from './Icons';
import { useTheme } from './ThemeContextProvider';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps & { isOpen?: boolean; onClose?: () => void; userRole?: string; userAvatar?: string; onLogout?: () => void }> = ({ currentView, onNavigate, isOpen, onClose, userRole, userAvatar, onLogout }) => {
  const { theme, toggleTheme } = useTheme();
  const [deferredPrompt, setDeferredPrompt] = React.useState<any>(null);
  const [saasConfig, setSaasConfig] = React.useState({ enabled: false, url: '#', company_logo: '', company_name: '' });

  React.useEffect(() => {
    // Fetch SaaS gateway configuration
    fetch('/api/settings/saas')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSaasConfig({ 
            enabled: data.saas_enabled, 
            url: data.gateway_url,
            company_logo: data.company_logo,
            company_name: data.company_name
          });
        }
      })
      .catch(err => console.error('Failed to load SaaS config:', err));

    // @ts-ignore
    if (window.deferredPWAInstallPrompt) {
      // @ts-ignore
      setDeferredPrompt(window.deferredPWAInstallPrompt);
    }
    const handleReady = () => {
      // @ts-ignore
      setDeferredPrompt(window.deferredPWAInstallPrompt);
    };
    window.addEventListener('pwa-prompt-ready', handleReady);
    return () => window.removeEventListener('pwa-prompt-ready', handleReady);
  }, []);

  const menuItems = [
    { id: 'Dashboard', icon: <HomeIcon />, label: 'Dashboard' },
    { id: 'Manager Dashboard', icon: <BriefcaseIcon />, label: 'Manager Dashboard' },
    { id: 'Accountant Dashboard', icon: <ChartBarIcon />, label: 'Accountant Dashboard' },
    { id: 'Virtual Machine', icon: <MonitorIcon />, label: 'Virtual Machine' },
    { id: 'Dillo Browser', icon: <SearchIcon />, label: 'Dillo Browser' },
    { id: 'Attendance', icon: <ClockIcon />, label: 'Attendance' },
    { id: 'Live Tracking', icon: <LocationIcon />, label: 'Live Tracking' },
    { id: 'Teams', icon: <UserIcon />, label: 'Teams' },
    { id: 'Employee', icon: <UserIcon />, label: 'Users' },
    { id: 'Roles', icon: <ShieldIcon />, label: 'Roles' },
    { id: 'Attendance Report', icon: <ClipboardIcon />, label: 'Attendance' },
    { id: 'Payroll', icon: <ClipboardIcon />, label: 'Payroll' },
    { id: 'Work Location', icon: <MapPinIcon />, label: 'Work Location' },
    { id: 'Task', icon: <ClipboardIcon />, label: 'Tasks' },
    { id: 'Violations', icon: <ShieldIcon />, label: 'Violations' },
    { id: 'Leave', icon: <LeaveIcon />, label: 'Leaves' },
    { id: 'AI Twin', icon: '🧠', label: 'AI Twin' },
    { id: 'Chat', icon: '💬', label: 'Live Chat' },
    { id: 'Shift', icon: <FilterIcon />, label: 'Shifts' },
    { id: 'Integrations', icon: <MapPinIcon />, label: 'Integrations' },
    { id: 'Travel Claims', icon: <ClipboardIcon />, label: 'Travel Claims' },
    { id: 'HelpDesk', icon: <LifebuoyIcon />, label: 'Help Desk' },
    { id: 'Support Tickets', icon: <LifebuoyIcon />, label: 'Support Tickets' },
    { id: 'Timesheets', icon: <ClockIcon />, label: 'Timesheets' },
    { id: 'Clients', icon: <UserIcon />, label: 'Clients' },
    { id: 'Client_Kiosk', icon: <UserIcon />, label: 'Client Kiosk' },
    { id: 'Audit Logs', icon: <DocumentIcon />, label: 'Audit Logs' },
    { id: 'Polls', icon: <ChartBarIcon />, label: 'Polls' },
    { id: 'LMS', icon: <AcademicCapIcon />, label: 'LMS' },
    { id: 'Onboarding', icon: <CheckCircleIcon />, label: 'Onboarding' },
    { id: 'Recruitment', icon: <BriefcaseIcon />, label: 'Recruitment' },
    { id: 'Performance', icon: <StarIcon />, label: 'Performance' },
    { id: 'Directory', icon: <UserIcon />, label: 'Directory' },
    { id: 'Calendar', icon: <CalendarIcon />, label: 'Calendar' },
    { id: 'Assets', icon: <ArchiveIcon />, label: 'Assets' },
    { id: 'Documents', icon: <DocumentIcon />, label: 'Documents' },
    { id: 'Admin Panel', icon: <ShieldIcon />, label: 'Admin Panel' },
    { id: 'Admin Notifications', icon: <BellIcon />, label: 'Test Notifications' },
    { id: 'Account', icon: <UserIcon />, label: 'Account' },
    { id: 'Announcements', icon: <BellIcon />, label: 'Announcements' },
  ];

  const filteredItems = menuItems.filter(item => {
    const role = userRole ? userRole.replace(/\b([a-z])/g, (match) => match.toUpperCase()) : '';
    
    if (['Super Admin', 'Master Admin'].includes(role)) return true;

    if (['Company Admin', 'CEO', 'Admin'].includes(role)) {
       const restricted = ['Admin Notifications'];
       if (role === 'Admin') {
           restricted.push('Manager Dashboard', 'Accountant Dashboard');
       }
       return !restricted.includes(item.id);
    }

    if (role === 'HR') {
       const hrRestricted = ['Admin Panel', 'Admin Notifications', 'Virtual Machine', 'Dillo Browser', 'Audit Logs', 'Integrations'];
       return !hrRestricted.includes(item.id);
    }

    if (['Site Admin', 'Site Manager'].includes(role)) {
       const siteAllowed = ['Admin Panel', 'Dashboard', 'Attendance', 'Live Tracking', 'Employee', 'Attendance Report', 'Task', 'Leave', 'Shift', 'Timesheets', 'Clients', 'Account', 'Announcements', 'AI Twin', 'Chat', 'Roles', 'HelpDesk', 'Support Tickets', 'Directory', 'Virtual Machine', 'Assets'];
       return siteAllowed.includes(item.id);
    }

    if (role === 'Accountant') {
      const accountantAllowed = ['Accountant Dashboard', 'Payroll', 'Travel Claims', 'Timesheets', 'Clients', 'Client_Kiosk', 'Account', 'Announcements', 'AI Twin', 'Chat', 'Dashboard', 'Directory', 'Attendance', 'Task', 'Leave', 'HelpDesk', 'LMS', 'Performance', 'Documents', 'Polls', 'Calendar', 'Assets'];
      return accountantAllowed.includes(item.id);
    }

    if (['Manager', 'Project Manager', 'HR Manager'].includes(role)) {
      const managerAllowed = ['Manager Dashboard', 'Dashboard', 'Attendance', 'Live Tracking', 'Task', 'Leave', 'Teams', 'Timesheets', 'Clients', 'Client_Kiosk', 'Account', 'Announcements', 'AI Twin', 'Chat', 'Directory', 'Travel Claims', 'HelpDesk', 'LMS', 'Performance', 'Documents', 'Polls', 'Calendar', 'Assets'];
      return managerAllowed.includes(item.id);
    }

    // Default Employee allowed list
    const employeeAllowed = ['Dashboard', 'Attendance', 'Live Tracking', 'Task', 'Leave', 'Timesheets', 'Travel Claims', 'HelpDesk', 'LMS', 'Performance', 'Directory', 'Calendar', 'Documents', 'Account', 'Announcements', 'AI Twin', 'Chat', 'Polls', 'Clients', 'Client_Kiosk', 'Assets'];
    return employeeAllowed.includes(item.id);
  });

  const [searchQuery, setSearchQuery] = React.useState('');
  const displayedItems = filteredItems.filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        absolute lg:static inset-y-0 left-0 z-50
        w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
        flex flex-col items-stretch py-4 shadow-sm
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        h-full overflow-y-auto
      `}>
        {/* Search Bar */}
        <div className="px-6 py-5 flex items-center gap-3">
        {saasConfig.company_logo ? (
          <img src={saasConfig.company_logo} alt="Company Logo" className="h-8 w-auto object-contain drop-shadow-sm rounded" />
        ) : (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-accent flex items-center justify-center shadow-lg shadow-brand-primary/20 flex-shrink-0">
            <span className="text-white font-bold text-xl">
              {saasConfig.company_name ? saasConfig.company_name.charAt(0).toUpperCase() : 'A'}
            </span>
          </div>
        )}
        <div className="flex flex-col">
          <span className="font-bold text-gray-800 dark:text-gray-100 leading-tight">
            Aetheria Attendance
          </span>
          <span className="text-xs text-brand-secondary font-medium tracking-wide uppercase">
            {saasConfig.company_name || 'ENTERPRISE'}
          </span>
        </div>
      </div>
        <div className="px-4 mb-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <SearchIcon className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search menus..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200"
            />
          </div>
        </div>

        <div className="flex-1 w-full px-3 space-y-1">
          {displayedItems.map((item, index) => {
            const isActive = currentView === item.id;
            const isAITwin = item.id === 'AI Twin';
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  onClose?.();
                }}
                className={`w-full flex items-center py-2.5 px-3 rounded-lg transition-all duration-200 group relative overflow-hidden ${
                  isActive
                    ? 'text-brand-primary dark:text-blue-400 bg-brand-primary/10 dark:bg-blue-900/20 font-semibold'
                    : isAITwin 
                      ? 'text-purple-600 dark:text-purple-400 hover:bg-purple-50 font-bold' 
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 font-medium'
                }`}
              >
                {isAITwin && !isActive && (
                  <div className="absolute inset-0 bg-purple-500/5 animate-pulse" />
                )}
                <div className={`mr-3 flex-shrink-0 transition-transform duration-200 ${isActive || isAITwin ? 'scale-110' : 'group-hover:scale-110'}`}>
                  {typeof item.icon === 'string' 
                    ? <span className="text-xl leading-none flex items-center justify-center w-5 h-5">{item.icon}</span>
                    : React.cloneElement(item.icon as React.ReactElement, { className: 'w-5 h-5' })}
                </div>
                <span className="text-sm truncate">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* User Avatar, SaaS Gateway, PWA Install & Theme Toggle at Bottom */}
        <div className="mt-auto pt-4 border-t border-gray-100 w-full flex flex-col items-center gap-4 pb-4">
          
          <div className="px-4 py-2 bg-gradient-to-r from-gray-700 to-gray-600 text-white text-[10px] font-bold rounded-xl shadow-lg w-[90%] text-center flex flex-col items-center gap-1 opacity-70 cursor-not-allowed">
            <span>✨</span>
            <span>Aetheria SaaS (Coming Soon)</span>
          </div>

          {deferredPrompt && (
            <button
              onClick={async () => {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                if (outcome === 'accepted') setDeferredPrompt(null);
              }}
              className="px-2 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] rounded-lg shadow-md hover:shadow-lg transition-all animate-pulse"
              title="Install App"
            >
              Install App
            </button>
          )}

          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {userRole && (
            <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 shadow-sm">
              <img
                src={userAvatar || `https://ui-avatars.com/api/?name=User&background=random`}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
