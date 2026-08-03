import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import QuickActionMenu from './components/QuickActionMenu';
import AdminDashboard from './components/AdminDashboard';
import { sendNotification } from './utils/notificationUtils';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import LoginScreen from './components/LoginScreen';
import AccountView from './components/AccountView';
import GenericView, { FieldSchema } from './components/GenericView';
import FaceAttendance from './components/FaceAttendance';
import OfflineFallback from './components/OfflineFallback';

const employeeSchema: FieldSchema[] = [{ name: 'name', label: 'Name', type: 'text' }, { name: 'email', label: 'Email', type: 'text' }, { name: 'role', label: 'Select', type: 'select', options: ['Admin', 'User'] }];
const teamSchema: FieldSchema[] = [{ name: 'name', label: 'Team Name', type: 'text' }];
const taskSchema: FieldSchema[] = [{ name: 'title', label: 'Task Title', type: 'text' }, { name: 'assigned_to', label: 'Assign To (Email/Name)', type: 'text' }, { name: 'due_date', label: 'Due Date', type: 'date' }, { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Completed'] }];
const leaveSchema: FieldSchema[] = [{ name: 'employee_name', label: 'Employee', type: 'text' }, { name: 'type', label: 'Type/Reason', type: 'text' }, { name: 'status', label: 'Status', type: 'select', options: ['Pending', 'Approved', 'Rejected'] }];
const locationSchema: FieldSchema[] = [
  { name: 'name', label: 'Location Name', type: 'text' },
  { name: 'location', label: 'Map Coordinates & Geofence Picker', type: 'location' },
  { name: 'geofence_radius', label: 'Geofence Radius (m)', type: 'number' }
];
const integrationSchema: FieldSchema[] = [{ name: 'name', label: 'Integration Name', type: 'text' }, { name: 'status', label: 'Status', type: 'text' }];
const claimSchema: FieldSchema[] = [{ name: 'amount', label: 'Amount', type: 'number' }, { name: 'status', label: 'Status', type: 'text' }];
const ticketSchema: FieldSchema[] = [{ name: 'subject', label: 'Ticket Subject', type: 'text' }, { name: 'status', label: 'Status', type: 'select', options: ['Open', 'In Progress', 'Closed'] }];

import { SaaSQuestionnaire } from './components/SaaSQuestionnaire';
import FaceRegistration from './components/FaceRegistration';
import UserTaskView from './components/UserTaskView';
import LeaveApplication from './components/LeaveApplication';
import ChatSystem from './components/ChatSystem';
import DigitalTwinChat from './components/DigitalTwinChat';
import ContinuousFaceScanner from './components/ContinuousFaceScanner';
import ShiftManagement from './components/ShiftManagement';
import UserManagement from './components/UserManagement';
import AttendanceCorrection from './components/AttendanceCorrection';
import TravelClaims from './components/TravelClaims';
import AttendanceReport from './components/AttendanceReport';
import PayrollReport from './components/PayrollReport';
import PendingApprovalScreen from './components/PendingApprovalScreen';
import HRPanel from './components/HRPanel';
import ManagerDashboard from './components/ManagerDashboard';
import CEODashboard from './components/CEODashboard';
import AccountantDashboard from './components/AccountantDashboard';
import MaintenanceScreen from './components/MaintenanceScreen';
import SubscriptionValidationScreen from './components/SubscriptionValidationScreen';
import { CloseIcon } from './components/Icons';
import {
  INITIAL_EMPLOYEES, INITIAL_TASKS, INITIAL_LEAVES,
  INITIAL_SHIFTS, INITIAL_INTEGRATIONS, INITIAL_CLAIMS,
  DEPARTMENTS, ROLES, MANAGERS, INITIAL_USERS
} from './constants';
import { AttendanceStatus, UserProfile } from './types';
import type { AppNotification as Notification } from './appTypes';
import { supabase, supabaseAdmin } from './supabaseClient';
import DocumentCenter from './components/DocumentCenter';
import AssetManager from './components/AssetManager';
import TeamCalendar from './components/TeamCalendar';
import EmployeeDirectory from './components/EmployeeDirectory';
import PerformanceReview from './components/PerformanceReview';
import AttendanceExceptionsReview from './components/AttendanceExceptionsReview';
import Recruitment from './components/Recruitment';
import Onboarding from './components/Onboarding';
import LMS from './components/LMS';
import HelpDesk from './components/HelpDesk';
import TimesheetEntry from './components/TimesheetEntry';
import VisitorLog from './components/VisitorLog';
import VisitorCheckIn from './components/VisitorCheckIn';
import AuditLogViewer from './components/AuditLogViewer';
import Polls from './components/Polls';
import AnnouncementBoard from './components/AnnouncementBoard';
import LiveTracking from './components/LiveTracking';
import DilloBrowser from './components/DilloBrowser';
import VirtualMachine from './components/VirtualMachine';
import RoleManagement from './components/RoleManagement';
import SetupGateway from './components/SetupGateway';
import AdminNotifications from './components/AdminNotifications';
import NotFound404 from './components/NotFound404';
import { startAuditEngine } from './utils/auditEngine';

// Helper Toast Component (Moved to top)
const Toast = ({ notifications, onClose }: { notifications: Notification[], onClose: (id: string) => void }) => (
  <div className="fixed bottom-20 left-4 right-4 md:bottom-4 md:right-4 md:left-auto flex flex-col gap-2 z-[100]">
    {notifications.map(n => (
      <div
        key={n.id}
        className={`
        flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border-l-4 min-w-[300px] transform transition-all duration-300 animate-slide-up bg-white
        ${n.type === 'success' ? 'border-green-500' : n.type === 'error' ? 'border-red-500' : 'border-blue-500'}
      `}
      >
        <div className={`
         ${n.type === 'success' ? 'text-green-500' : n.type === 'error' ? 'text-red-500' : 'text-blue-500'}
      `}>
          {n.type === 'success' ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          ) : n.type === 'error' ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          )}
        </div>
        <span className="text-sm font-medium text-gray-800">{n.message}</span>
        <button onClick={() => onClose(n.id)} className="ml-auto text-gray-400 hover:text-gray-600">
          <CloseIcon />
        </button>
      </div>
    ))}
  </div>
);


const App: React.FC = () => {
  const [windowHeight, setWindowHeight] = useState(window.innerHeight);

  useEffect(() => {
    const handleResize = () => setWindowHeight(window.innerHeight);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authError, setAuthError] = useState<string | undefined>(undefined);

  // Removed legacy userDatabase
  const [currentUser, setCurrentUser] = useState<UserProfile>({
    id: '', name: '', email: '', role: '', phone: '', company: '', avatar: ''
  });
  const [isFaceRegistered, setIsFaceRegistered] = useState(false);
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);
  const [isBypassed, setIsBypassed] = useState(false);
  const [isDeveloperMode, setIsDeveloperMode] = useState(false);
  const [devModePassword, setDevModePassword] = useState('');
  
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).AndroidApp) {
      if ((window as any).AndroidApp.isDeveloperModeEnabled && (window as any).AndroidApp.isDeveloperModeEnabled()) {
        setIsDeveloperMode(true);
      }
    }
  }, []);

  // SaaS Subscription State
  const [isSubscriptionValid, setIsSubscriptionValid] = useState<boolean | null>(null);

  // Helper to verify subscription
  const verifySubscriptionStatus = async (userProfile: UserProfile): Promise<boolean> => {
    // Super Admins always bypass
    if (userProfile.role === 'Super Admin') return true;

    // LOCAL DEMO BYPASS:
    return true;
  };

  // Check Maintenance Mode on Mount & Subscription
  useEffect(() => {
    const checkMaintenance = async () => {
      try {
        const res = await fetch('/api/query', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            table: 'system_settings',
            action: 'select',
            filters: [{ column: 'key', operator: 'eq', value: 'maintenance_mode' }],
            single: true
          })
        });
        const json = await res.json();
        const data = json.data;
        if (data && data.value) {
          let parsedValue = data.value;
          if (typeof parsedValue === 'string') {
            try {
              parsedValue = JSON.parse(parsedValue);
            } catch (e) {
              parsedValue = { enabled: parsedValue === 'true' };
            }
          }
          if (parsedValue.enabled || parsedValue === 'true' || parsedValue === true) {
            setIsMaintenanceMode(true);
          } else {
            setIsMaintenanceMode(false);
          }
        } else {
          setIsMaintenanceMode(false);
        }
      } catch (error) {
        console.error("Maintenance Check Error:", error);
      }
    };

    checkMaintenance();
    const interval = setInterval(() => {
      checkMaintenance();
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // Auth Persistence & Native Notifications
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = async () => {
      setIsOffline(false);
      
      // Process offline queue
      const queue = localStorage.getItem('offlineQueue');
      if (queue) {
        try {
          const items = JSON.parse(queue);
          if (items.length > 0) {
            addNotification(`Syncing ${items.length} offline actions...`, 'info');
            for (const item of items) {
              if (item.type === 'check_in') {
                await supabase.from('attendance_sessions').insert([item.payload]);
                
                // Alert admin if the offline check-in contained a violation (e.g., out of bounds, mock location)
                if (item.payload.status === 'Half Day' || item.payload.status === 'Pending Approval') {
                  await sendNotification('admin@test.com', '🚨 Offline Violation Synced', `Employee ${item.payload.name || item.payload.user_id} synced an offline check-in with a violation: ${item.payload.notes}`, 'error');
                  await sendNotification('hr@test.com', '🚨 Offline Violation Synced', `Employee ${item.payload.name || item.payload.user_id} synced an offline check-in with a violation: ${item.payload.notes}`, 'error');
                } else {
                  await sendNotification('admin@test.com', 'Offline Check-in Synced', `Employee ${item.payload.name || item.payload.user_id} successfully synced an offline check-in.`, 'info');
                }
              } else if (item.type === 'check_out') {
                const { data } = await supabase.from('attendance_sessions')
                  .select('id, status, check_in_time')
                  .eq('user_id', item.payload.user_id)
                  .eq('date', item.payload.date)
                  .order('created_at', { ascending: false }).limit(1);
                  
                if (data && data[0]) {
                  await supabase.from('attendance_sessions').update(item.payload.update).eq('id', data[0].id);
                }
              }
            }
            localStorage.removeItem('offlineQueue');
            addNotification('Offline sync complete!', 'success');
          }
        } catch (e) {
          console.error("Failed to sync offline queue:", e);
        }
      }
    };
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // --- AUTHENTICATION & INITIALIZATION ---
  useEffect(() => {
    const initializeApp = async () => {
      // -- CONSOLE OVERRIDE FOR ERROR VIEW --
      if (typeof window !== 'undefined' && !(window as any)._consoleOverridden) {
        (window as any)._consoleOverridden = true;
        (window as any)._logs = [];

        const logToStore = (type: string, args: any[]) => {
          const msg = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
          (window as any)._logs.push({ type, message: msg, timestamp: new Date().toISOString() });
          if ((window as any)._logs.length > 50) (window as any)._logs.shift();
        };

        const originalLog = console.log;
        const originalError = console.error;
        const originalWarn = console.warn;

        console.log = (...args) => {
          logToStore('log', args);
          // originalLog(...args); // Keep commented for "No Console" mode as requested
        };
        console.error = (...args) => {
          logToStore('error', args);
        };
        console.warn = (...args) => {
          logToStore('warn', args);
        };
      }

      // 1. Check for initial session
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        await handleSessionRestoration(session);
      } else {
        setIsLoading(false);
      }

      // 2. Set up Auth Listener
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('Auth Event:', event);

        if (event === 'SIGNED_IN' && session) {
          await handleSessionRestoration(session);
        } else if (event === 'SIGNED_OUT') {
          // On logout, ensure we clear state (DB update handled in handleLogout or before signout call if possible, 
          // but event implies it's done. If we can't update DB here, we rely on the specific logout button handler)
          setIsLoggedIn(false);
          setCurrentUser({ id: '', name: '', email: '', role: '', phone: '', company: '', avatar: '' });
          setIsLoading(false);
        }
      });

      return () => subscription.unsubscribe();
    };

    initializeApp();

    // 3. Request Notification Permission
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        ('Notification' in window ? Notification.requestPermission() : Promise.resolve('denied'));
      }
    }
  }, []);

  // --- AUTOMATED PUSH NOTIFICATION SUBSCRIPTION ---
  useEffect(() => {
    if (!isLoggedIn || !currentUser?.email) return;

    const subscribeToPush = async () => {
      try {
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
        
        if ('Notification' in window) {
          let perm = Notification.permission;
          if (perm === 'default') {
            perm = await Notification.requestPermission();
          }
          
          if (perm === 'granted') {
            const res = await fetch('/api/notifications/vapidPublicKey');
          if (!res.ok) return;
          const vapidPublicKey = await res.text();

          const urlBase64ToUint8Array = (base64String: string) => {
            const padding = '='.repeat((4 - base64String.length % 4) % 4);
            const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
            const rawData = window.atob(base64.trim());
            const outputArray = new Uint8Array(rawData.length);
            for (let i = 0; i < rawData.length; ++i) {
              outputArray[i] = rawData.charCodeAt(i);
            }
            return outputArray;
          };

          const registration = await navigator.serviceWorker.ready;
          const existingSub = await registration.pushManager.getSubscription();
          if (existingSub) {
            await existingSub.unsubscribe();
          }
          
          const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
          });

          await fetch('/api/notifications/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subscription, userId: currentUser.email })
          });
          console.log('Successfully subscribed to Web Push Notifications as', currentUser.email);
          }
        }
      } catch (err) {
        console.error('Failed to auto-subscribe to push notifications:', err);
      }
    };

    subscribeToPush();
  }, [isLoggedIn, currentUser?.email]);

  // Audit Engine (runs when logged in as Admin)
  useEffect(() => {
    if (isLoggedIn && ['Super Admin', 'Master Admin', 'Admin', 'Company Admin', 'Site Admin', 'Site Manager'].includes(currentUser.role)) {
      const stopEngine = startAuditEngine();
      return () => stopEngine();
    }
  }, [isLoggedIn, currentUser.role]);

  // Helper to process session and fetch profile
  const handleSessionRestoration = async (session: any) => {
    try {
      console.log('Restoring session for:', session.user.email);
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      // If it's a new user (no profile yet), handleLogin will handle it.
      // We only restore if profile exists.
      if (profile) {
        // We now allow 'Pending' users to login to see their status screen.
        // The routing logic at the bottom of the component will intercept them.

        const userProfile: UserProfile = {
          id: profile.id,
          name: profile.name,
          email: profile.email,
          role: profile.role,
          phone: profile.phone || '',
          company: profile.company,
          avatar: profile.avatar,
          approvalStatus: profile.approval_status,
          salary: profile.salary,
          face_descriptor: profile.face_descriptor,
          office_location: profile.office_location,
          weekly_offs: profile.weekly_offs
        };

        // --- 2FA CHECK ---
        // Use Cloud State instead of Local Storage
        const isVerified = profile.is_2fa_verified === true || profile.is_2fa_verified === 1 || profile.is_2fa_verified === 'true' || localStorage.getItem('2fa_verified') === 'true';

        // Emergency Access Check
        const hasEmergencyAccess = profile.emergency_access_expires_at && new Date(profile.emergency_access_expires_at) > new Date();
        console.log('Session valid, restoring login directly.');

        setCurrentUser(userProfile);
        setIsLoggedIn(true);

        // Subscription Check
        const subValid = await verifySubscriptionStatus(userProfile);
        setIsSubscriptionValid(subValid);

        checkFaceRegistration(profile);
      }
    } catch (err) {
      console.error('Session Restoration Failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // --- REALTIME SUBSCRIPTIONS ---
  useEffect(() => {
    if (!isLoggedIn) return;

    // Announcements Listener
    const announcementSub = supabase
      .channel('public:announcements')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, (payload) => {
        console.log('🔔 REALTIME EVENT RECEIVED:', payload);
        console.log('Event Type:', payload.eventType);

        if (payload.eventType === 'INSERT') {
          const newMsg = payload.new as any;
          console.log('Processing Insert:', newMsg);

          // Show Native Notification
          if (typeof window !== 'undefined' && (window as any).AndroidApp && (window as any).AndroidApp.showNotification) {
            try {
              (window as any).AndroidApp.showNotification(newMsg.title || 'New Announcement', newMsg.message || 'Check the dashboard for details.');
            } catch (e) {
              console.error('Android notification failed:', e);
            }
          } else if ('Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification(newMsg.title || 'New Announcement', {
                body: newMsg.message || 'Check the dashboard for details.',
                icon: '/pwa-192x192.png'
              });
            } catch (e) {
              console.error('Native notification failed:', e);
            }
          }
          // Internal Toast
          addNotification(newMsg.title || 'New Announcement', 'info');
        }
      })
      .subscribe((status) => {
        console.log('🔔 Subscription Status:', status);
      });

    // Other Realtime Data
    const dataSub = supabase.channel('app-data-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => { fetchData(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance_sessions' }, () => { fetchData(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => { fetchData(); })
      .subscribe();

    return () => {
      supabase.removeChannel(announcementSub);
      supabase.removeChannel(dataSub);
    };
  }, [isLoggedIn]);

  // Initial Data Fetch
  useEffect(() => {
    if (isLoggedIn) {
      fetchData();
    }
  }, [isLoggedIn, currentUser?.email]);

  // Navigation State
  const [currentView, setCurrentView] = useState('Dashboard');
  const [pending2FAUser, setPending2FAUser] = useState<UserProfile | null>(null); // State for user pending 2FA

  // Notification State
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const handleLogout = async () => {
    try {
      if (currentUser.email) {
        // Reset Cloud 2FA State
        await supabase.from('profiles').update({ is_2fa_verified: false }).eq('email', currentUser.email);
        localStorage.removeItem('2fa_verified');
      }
    } catch (err) { console.error('Error clearing 2FA state:', err); }

    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Error signing out:', err);
    }
    setIsLoggedIn(false);
    setCurrentUser({ id: '', name: '', email: '', role: '', phone: '', company: '', avatar: '' });
  };

  // Background Location Tracking
  useEffect(() => {
    if (!isLoggedIn || !currentUser.id || !navigator.geolocation) return;
    
    // Only track if they are checked in or during work hours? We'll track whenever logged in as requested
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        fetch('/api/location/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: currentUser.id, latitude, longitude, accuracy })
        }).catch(console.error);
      },
      (err) => console.error("Background Location Error:", err),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
    );
    
    return () => navigator.geolocation.clearWatch(watchId);
  }, [isLoggedIn, currentUser.id]);


  // Check if User Exists (For OTP Pre-check)
  const verifyUserExists = async (email: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('email')
        .eq('email', email)
        .single();

      return !!data && !error;
    } catch (err) {
      return false;
    }
  };

  // Phone Login Handling
  const handle2FAVerification = async (verifiedPhone: string) => {
    setAuthError(undefined);
    try {
      console.log('Verifying 2FA Phone:', verifiedPhone);

      if (!pending2FAUser) {
        throw new Error('Session invalid. Please login again.');
      }

      // Check if user has a designated phone number
      if (!pending2FAUser.phone) {
        console.warn('No designated phone number found for this account. Allowing bypass path.');
      }

      // Helper to normalize phone numbers (keep last 10 digits)
      const normalize = (p: string) => p.replace(/\D/g, '').slice(-10);

      if (verifiedPhone !== 'BYPASS-7-CLICKS') {
        if (!pending2FAUser.phone) {
          throw new Error('No designated phone number found for this account. Please use the backdoor bypass.');
        }
        const registered = normalize(pending2FAUser.phone);
        const incoming = normalize(verifiedPhone);

        console.log(`Matching Phone: Registered(***${registered.slice(-4)}) vs Incoming(***${incoming.slice(-4)})`);

        if (registered !== incoming) {
          throw new Error(`Phone number verification failed. Please use the registered number ending in ${pending2FAUser.phone.slice(-4)}`);
        }
      } else {
        console.log('OTP Bypass secret triggered, skipping phone validation.');
      }

      // 3. Complete Login
      // Update Cloud State
      await supabase.from('profiles').update({ is_2fa_verified: true }).eq('email', pending2FAUser.email);
      localStorage.setItem('2fa_verified', 'true');

      setCurrentUser(pending2FAUser);
      setIsLoggedIn(true);

      // Subscription Check
      const subValid = await verifySubscriptionStatus(pending2FAUser);
      setIsSubscriptionValid(subValid);

      setPending2FAUser(null); // Clear pending

      // Determine view
      if (pending2FAUser.role === 'Super Admin') {
        setCurrentView('Dashboard');
      } else {
        setCurrentView('Attendance');
      }

      checkFaceRegistration(pending2FAUser.email);
      addNotification(`Welcome back, ${pending2FAUser.name}`, 'success');

    } catch (err: any) {
      console.error('2FA Verification Error:', err);
      setAuthError(err.message || '2FA verification failed');
    }
  };

  const handleRequestEmergencyAccess = async (email: string) => {
    try {
      const { data: user, error: userError } = await supabase.from('profiles').select('name').eq('email', email).single();
      if (userError) throw new Error('User not found');

      // Create a Task for Admins
      const { error } = await supabase.from('tasks').insert([{
        title: `Emergency Access Request: ${user.name}`,
        assigned_to: 'Admin', // Or specific admin name if known
        priority: 'High',
        status: 'Pending',
        due_date: new Date().toISOString()
      }]);

      if (error) throw error;
      addNotification('Access request sent to Admin. Please wait for approval.', 'success');
    } catch (err: any) {
      console.error(err);
      addNotification('Failed to send request: ' + err.message, 'error');
      throw err;
    }
  };


  // Auth Handlers
  const handleLogin = async (email: string, pass: string) => {
    setAuthError(undefined);

    let data, error;

    try {
      const { data: resultData, error: resultError } = await supabase.auth.signInWithPassword({
        email,
        password: pass,
      });

      data = resultData;
      error = resultError;
    } catch (err: any) {
      alert('Login Fetch Error: ' + err.message);
      setAuthError(err.message || 'Login failed');
      return;
    }

    if (error) {
      alert('Login Validation Error: ' + error.message);
      setAuthError(error.message);
      return;
    }

    if (data?.user) {
      // Fetch profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data?.user.id)
        .single();

      if (profileError || !profile) {
        console.log('Profile missing, creating fallback...');
        // Fallback: Create a profile if it's missing (Self-healing)
        const isCompanyAdmin = email.toLowerCase().startsWith('admin');
        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .insert([
            {
              id: data?.user.id,
              email: email,
              name: email.split('@')[0],
              role: isCompanyAdmin ? 'Admin' : 'Employee',
              company: 'Aetheria Presence',
              avatar: '/aetheria_logo.png',
              approval_status: isCompanyAdmin ? 'Approved' : 'Pending',
              phone: null,
              salary: 0,
              password: pass
            }
          ])
          .select()
          .single();

        if (createError) {
          setAuthError('Error loading profile: ' + createError.message);
          await supabase.auth.signOut();
          return;
        }

        // Use the newly created profile
        if (newProfile) {
          // We allow 'Pending' users to login to see their status screen.
          
          const userProfile: UserProfile = {
            id: newProfile.id,
            name: newProfile.name,
            email: newProfile.email,
            role: newProfile.role,
            phone: newProfile.phone || '',
            company: newProfile.company,
            avatar: newProfile.avatar,
            approvalStatus: newProfile.approval_status,
            salary: newProfile.salary,
            weekly_offs: newProfile.weekly_offs
          };

          // Determine view
          const roleLower = (userProfile.role || '').toLowerCase();
          if (['super admin', 'ceo', 'master admin', 'admin'].includes(roleLower)) {
            setCurrentView('Dashboard');
          } else if (roleLower === 'hr') {
            setCurrentView('HR Panel');
          } else if (roleLower === 'manager') {
            setCurrentView('Manager Dashboard');
          } else if (roleLower === 'accountant') {
            setCurrentView('Accountant Dashboard');
          } else if (['company admin', 'site admin'].includes(roleLower)) {
            setCurrentView('Admin Panel');
          } else {
            setCurrentView('Attendance');
          }
          
          setCurrentUser(userProfile);
          setIsLoggedIn(true);
          const subValid = await verifySubscriptionStatus(userProfile);
          setIsSubscriptionValid(subValid);
          checkFaceRegistration(newProfile.email);
          return;
        }
      } else if (profile) {
        // Automatically approve normal 'Admin' accounts on login if they were pending
        if (profile.approval_status === 'Pending' && email.toLowerCase().startsWith('admin')) {
          const { error: updateError } = await supabase
            .from('profiles')
            .update({ approval_status: 'Approved', role: 'Admin' })
            .eq('id', data?.user.id);

          if (!updateError) {
            profile.approval_status = 'Approved';
            profile.role = 'Admin';
            addNotification('Company Admin account auto-approved.', 'success');
          }
        }

        // 2FA for existing users
        const userProfile: UserProfile = {
          id: profile.id,
          name: profile.name,
          email: profile.email,
          role: profile.role,
          phone: profile.phone || '', // Might be empty
          company: profile.company,
          avatar: profile.avatar,
          approvalStatus: profile.approval_status,
          salary: profile.salary,
          weekly_offs: profile.weekly_offs
        };

        // We allow 'Pending' users to login to see their status screen.
        
        if (userProfile.approvalStatus === 'Rejected') {
          setAuthError('Your account has been rejected by Admin.');
          await supabase.auth.signOut();
          return;
        }

        // Automatically login
        setCurrentUser(userProfile);
        setIsLoggedIn(true);
        checkFaceRegistration(profile.email);
        
        const roleLower = (profile.role || '').toLowerCase();
        if (['super admin', 'ceo', 'master admin', 'admin'].includes(roleLower)) {
          setCurrentView('Dashboard');
        } else if (roleLower === 'hr') {
          setCurrentView('HR Panel');
        } else if (roleLower === 'manager') {
          setCurrentView('Manager Dashboard');
        } else if (roleLower === 'accountant') {
          setCurrentView('Accountant Dashboard');
        } else if (['company admin', 'site admin'].includes(roleLower)) {
          setCurrentView('Admin Panel');
        } else {
          setCurrentView('Attendance');
        }
        addNotification(`Welcome back, ${profile.name}`, 'info');
        return;
      }
    }
  };


  const handleSignup = async (email: string, pass: string, name: string, company: string) => {
    setAuthError(undefined);

    // 1. Sign up with Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
    });

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (data?.user) {
      // Auto-approve if email starts with 'admin' (but grant regular Admin, NOT Super Admin)
      const isCompanyAdmin = email.toLowerCase().startsWith('admin');
      const role = isCompanyAdmin ? 'Admin' : 'Employee';
      const status = isCompanyAdmin ? 'Approved' : 'Pending';

      // 2. Check for existing placeholder profile (created by Admin)
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .single();

      if (existingProfile) {
        const { error: updateError } = await supabase.from('profiles').update({
          id: data.user.id,
          name: name,
          company: company,
          password: pass // storing pass in DB since this is local mock DB
        }).eq('email', email);

        addNotification('Account activated! You can now log in.', 'success');
      } else {
        const { error: profileError } = await supabase.from('profiles').insert([{
          id: data.user.id,
          email: email,
          name: name,
          role: role,
          approval_status: status,
          company: company,
          password: pass // storing pass in DB since this is local mock DB
        }]);

        if (isCompanyAdmin) {
          addNotification('Company Admin account created!', 'success');
        } else {
          // Notify all admins that a new user registered
          const { data: admins } = await supabase.from('profiles').select('id, email').in('role', ['Super Admin', 'Admin', 'Company Admin', 'Master Admin']);
          if (admins && admins.length > 0) {
            const notifications = admins.map(admin => ({
              user_id: admin.email || admin.id,
              type: 'New User Registration',
              title: 'New Account Pending Approval',
              message: `${name} (${email}) from ${company} has registered and is waiting for your approval.`,
              link: '/',
              is_read: false
            }));
            await supabase.from('notifications').insert(notifications);
          }

          addNotification('Account created! Wait for Admin approval.', 'info');
        }
      }
    }
  };

  const handlePasswordResetRequest = async (email: string) => {
    setAuthError(undefined);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) {
      throw error;
    }
    // Success handled by LoginScreen alert
  };

  const handleAdminPasswordUpdate = async (email: string, newPass: string) => {
    if (!supabaseAdmin) {
      addNotification('Missing SUPABASE_SERVICE_ROLE_KEY. Cannot update passwords directly.', 'error');
      return;
    }

    try {
      // Find the user id by email from profiles since we need the Auth ID
      const { data: profile } = await supabase.from('profiles').select('id, name').eq('email', email).single();

      if (!profile) {
        addNotification(`Could not find profile for ${email}`, 'error');
        return;
      }

      const { data, error } = await supabaseAdmin.auth.admin.updateUserById(
        profile.id,
        { password: newPass }
      );

      if (error) throw error;
      addNotification(`Password updated successfully for ${profile.name}`, 'success');
    } catch (err: any) {
      console.error('Password Update Error:', err);
      addNotification(`Failed to update password: ${err.message}`, 'error');
    }
  };



  // Smart Check-in Reminder
  useEffect(() => {
    if (!isLoggedIn || currentUser.role !== 'Employee') return;

    const checkAttendance = async () => {
      const now = new Date();
      const tenAM = new Date();
      tenAM.setHours(10, 0, 0, 0);

      // Only check if it's check-in time (after 10 AM, before 6 PM)
      if (now >= tenAM && now.getHours() < 18) {
        
        // Skip if today is a holiday
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const todayName = dayNames[now.getDay()];
        let offs: string[] = [];
        try { offs = typeof currentUser.weekly_offs === 'string' ? JSON.parse(currentUser.weekly_offs) : (currentUser.weekly_offs || []); } catch(e){}
        if (offs.includes(todayName)) return;

        if (typeof window !== 'undefined' && (window as any).AndroidApp && (window as any).AndroidApp.showNotification) {
          // Native Android App Permission
        } else if ('Notification' in window && Notification.permission === 'default') {
          await ('Notification' in window ? Notification.requestPermission() : Promise.resolve('denied'));
        }

        const todayStr = now.toISOString().split('T')[0];

        const { data } = await supabase
          .from('attendance_sessions')
          .select('id')
          .eq('user_id', currentUser.email)
          .eq('date', todayStr)
          .maybeSingle();

        if (!data) {
          const reminderKey = 'attendance_reminder_' + todayStr;
          if (!localStorage.getItem(reminderKey)) {
            if (typeof window !== 'undefined' && (window as any).AndroidApp && (window as any).AndroidApp.showNotification) {
              (window as any).AndroidApp.showNotification('Attendance Reminder', `Hi ${currentUser.name}, you haven't checked in yet today!`);
            } else if ('Notification' in window && Notification.permission === 'granted') {
              try {
                new Notification('Attendance Reminder', {
                  body: `Hi ${currentUser.name}, you haven't checked in yet today!`,
                  icon: '/pwa-192x192.png'
                });
              } catch(e) {}
            }
            localStorage.setItem(reminderKey, 'true');
          }
        }
      }
    };

    checkAttendance();
    const interval = setInterval(checkAttendance, 30 * 60 * 1000); // Check every 30 mins

    return () => clearInterval(interval);
  }, [isLoggedIn, currentUser]);


  const checkFaceRegistration = async (profileOrEmail: any) => {
    // Helper to extract email or assume it's the object
    const email = typeof profileOrEmail === 'string' ? profileOrEmail : profileOrEmail.email;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('face_descriptor')
        .eq('email', email)
        .single();

      if (data && data.face_descriptor) {
        // robust check
        if (Array.isArray(data.face_descriptor) || (typeof data.face_descriptor === 'object' && Object.keys(data.face_descriptor).length > 0)) {
          console.log("Face Descriptor Found for", email);
          setIsFaceRegistered(true);
          setCurrentUser(prev => ({ ...prev, face_descriptor: data.face_descriptor }));
          return;
        }
      }
      console.log("No valid face descriptor found for", email);
      setIsFaceRegistered(false);

    } catch (err) {
      console.error('Error checking face registration:', err);
      setIsFaceRegistered(false);
    }
  };

  // Generic Handlers with Persistence


  // Data State
  const [employees, setEmployees] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [roles, setRoles] = useState<string[]>(['Super Admin', 'Master Admin', 'Company Admin', 'Admin', 'HR', 'Manager', 'Employee']);
  const [teams, setTeams] = useState<string[]>([]);
  const [shifts, setShifts] = useState<any[]>([]);
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [attendanceSessions, setAttendanceSessions] = useState<any[]>([]);

  // Fetch Data from Supabase
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const logAudit = async (action: string, details: string) => {
    try {
      if (!currentUser?.id && !currentUser?.email) return;
      await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table: 'audit_logs',
          action: 'insert',
          insertData: {
            id: Date.now().toString(),
            action,
            user_id: currentUser.id || currentUser.email,
            details,
            timestamp: new Date().toISOString()
          }
        })
      });
    } catch (err) { }
  };

  const createDbHandler = (tableName: string, setFunc: any) => ({
    save: async (item: any) => {
      let newItem = { ...item };
      const isNew = !newItem.id || String(newItem.id).startsWith('temp_');
      
      if (isNew) {
        newItem.id = Date.now().toString();
        const { error } = await supabase.from(tableName).insert([newItem]);
        if (!error) {
          setFunc((prev: any[]) => [...prev, newItem]);
          addNotification('Saved successfully', 'success');
          logAudit(`CREATE_${tableName.toUpperCase()}`, `Created record ${newItem.id}`);
        } else {
          addNotification('Failed to save', 'error');
        }
      } else {
        const { error } = await supabase.from(tableName).update(newItem).eq('id', newItem.id);
        if (!error) {
          setFunc((prev: any[]) => prev.map(i => i.id === newItem.id ? newItem : i));
          addNotification('Updated successfully', 'success');
          logAudit(`UPDATE_${tableName.toUpperCase()}`, `Updated record ${newItem.id}`);
        } else {
          addNotification('Failed to update', 'error');
        }
      }
    },
    delete: async (id: string) => {
      const { error } = await supabase.from(tableName).delete().eq('id', id);
        if (!error) {
          setFunc((prev: any[]) => prev.filter(i => i.id !== id));
          addNotification('Deleted successfully', 'info');
          logAudit(`DELETE_${tableName.toUpperCase()}`, `Deleted record ${id}`);
        } else {
        addNotification('Failed to delete', 'error');
      }
    }
  });

  const employeeHandler = createDbHandler('profiles', setEmployees);
  const taskHandler = createDbHandler('tasks', setTasks);
  const leaveHandler = createDbHandler('leaves', setLeaves);
  const locationHandler = createDbHandler('work_locations', setLocations);
  const integrationHandler = createDbHandler('integrations', setIntegrations);
  const claimHandler = createDbHandler('claims', setClaims);
  const ticketHandler = createDbHandler('tickets', setTickets);

  const roleHandler = {
    save: async (item: any) => {
      const name = item.name || item;
      const { error } = await supabase.from('roles').insert([{ id: Date.now().toString(), name }]);
      if (!error) {
        setRoles(prev => [...prev, name]);
        addNotification('Role added', 'success');
      } else addNotification('Failed to add role', 'error');
    },
    delete: async (name: string) => {
      const { error } = await supabase.from('roles').delete().eq('name', name);
      if (!error) {
        setRoles(prev => prev.filter((r: string) => r !== name));
        addNotification('Role deleted', 'info');
      } else addNotification('Failed to delete role', 'error');
    }
  };

  const handleCreateUser = (u: any) => employeeHandler.save(u);
  const handleUpdateUser = (u: any) => employeeHandler.save(u);
  const handleDeleteUser = (id: string) => employeeHandler.delete(id);
  const handleApproveUser = (id: string) => setEmployees((prev: any[]) => prev.map(e => e.id === id ? { ...e, approval_status: 'Approved' } : e));

  const fetchData = async () => {
    if (!isLoggedIn) return;

    const [
      { data: profiles },
      { data: att },
      { data: t },
      { data: l },
      { data: loc },
      { data: r },
      { data: tm },
      { data: s },
      { data: i },
      { data: c },
      { data: ticketsData }
    ] = await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('attendance_sessions').select('*'),
      supabase.from('tasks').select('*'),
      supabase.from('leaves').select('*'),
      supabase.from('work_locations').select('*'),
      supabase.from('roles').select('*'),
      supabase.from('teams').select('*'),
      supabase.from('shifts').select('*'),
      supabase.from('integrations').select('*'),
      supabase.from('claims').select('*'),
      supabase.from('tickets').select('*')
    ]);

    // -- MULTI-TENANT FILTERING --
    const userDomain = currentUser?.email?.split('@')[1]?.toLowerCase() || '';
    const isAetheria = userDomain === 'aetheriatechnologies.com';

    let filteredProfiles = profiles || [];
    if (!isAetheria && userDomain) {
      filteredProfiles = filteredProfiles.filter((p: any) => p.email && p.email.toLowerCase().endsWith(`@${userDomain}`));
      
      // Add Site Admin / Site Manager isolation
      if (['Site Admin', 'Site Manager'].includes(currentUser?.role)) {
        filteredProfiles = filteredProfiles.filter((p: any) => (p.office || p.office_location) === (currentUser?.office || currentUser?.office_location));
      }
    }

    const allowedEmails = new Set(filteredProfiles.map((p: any) => p.email));
    const allowedNames = new Set(filteredProfiles.map((p: any) => p.name));

    const finalAtt = !isAetheria && userDomain && att ? att.filter((a: any) => allowedEmails.has(a.user_id)) : att;
    const finalTasks = !isAetheria && userDomain && t ? t.filter((task: any) => allowedNames.has(task.assigned_to) || allowedEmails.has(task.assigned_to)) : t;
    const finalClaims = !isAetheria && userDomain && c ? c.filter((claim: any) => allowedEmails.has(claim.user_id) || allowedNames.has(claim.employee_name)) : c;
    const finalTickets = !isAetheria && userDomain && ticketsData ? ticketsData.filter((ticket: any) => allowedEmails.has(ticket.employee_id) || allowedEmails.has(ticket.assigned_to)) : ticketsData;

    if (finalAtt) {
      setAttendanceSessions(finalAtt);
      
      // Re-sync Geofence tracking for active session
      if (currentUser.role === 'Employee') {
        const todayStr = new Date().toISOString().split('T')[0];
        const activeSession = finalAtt.find((s: any) => s.user_id === currentUser.email && s.date === todayStr && s.check_out_time === null);
        if (activeSession && typeof window !== 'undefined' && (window as any).AndroidApp) {
          const officeLoc = loc ? loc.find((l: any) => l.name === currentUser.office_location) : null;
          if ((window as any).AndroidApp.startTrackingWithGeofence && officeLoc) {
            (window as any).AndroidApp.startTrackingWithGeofence(currentUser.email, officeLoc.lat, officeLoc.lng, officeLoc.radius || 500);
          } else {
            (window as any).AndroidApp.startTracking(currentUser.email);
          }
        }
      }
    }
    if (finalTasks) setTasks(finalTasks);

    let activeLeaves: any[] = [];
    if (l) {
      const today = new Date().toISOString().split('T')[0];
      
      let finalLeaves = l;
      if (!isAetheria && userDomain) {
         finalLeaves = l.filter((leave: any) => allowedNames.has(leave.employee_name) || allowedEmails.has(leave.employee_name));
      }
      
      activeLeaves = finalLeaves.filter((leave: any) => leave.end_date >= today);
      setLeaves(finalLeaves);
    }

    if (profiles) {
      const today = new Date().toISOString().split('T')[0];

      const updatedEmployees = filteredProfiles.map((p: any) => {
        let status = 'Absent';
        let location = undefined;

        // Check Leave
        const onLeave = activeLeaves.find((leave: any) =>
          leave.employee_name === p.name &&
          leave.status === 'Approved' &&
          leave.start_date <= today &&
          leave.end_date >= today
        );
        if (onLeave) status = 'Leave';

        // Check Attendance (Overrides Leave if they checked in anyway)
        if (finalAtt) {
          const session = finalAtt.find((a: any) => a.user_id === p.email && a.date === today);
          if (session) {
            status = session.check_out_time ? 'Checked Out' : 'Checked In';
            location = session.check_in_location;
          }
        }

        return {
          ...p,
          approvalStatus: p.approval_status,
          status,
          location
        };
      });

      setEmployees(updatedEmployees);

      // Sync currentUser if logged in
      if (currentUser && currentUser.email) {
        const updatedMe = updatedEmployees.find(e => e.email === currentUser.email);
        if (updatedMe) {
          setCurrentUser(prev => ({ ...prev, ...updatedMe }));
        }
      }
    }

    if (tm) setTeams(tm.map((t: any) => t.name));
    if (r) { const custom = r.map((role: any) => role.name); setRoles([...new Set(['Super Admin', 'Master Admin', 'Company Admin', 'Admin', 'HR', 'Manager', 'Employee', ...custom])]); }
    if (loc) setLocations(loc);
    if (s) setShifts(s);
    if (i) setIntegrations(i);
    if (finalClaims) setClaims(finalClaims);
    if (finalTickets) setTickets(finalTickets);

  };

  const handleCheckIn = async (
    location: { lat: number; lng: number; label: string; reason?: string },
    officeLat: number,
    officeLng: number,
    radius: number,
    isMockLocation: boolean = false
  ) => {
    const today = new Date().toISOString().split('T')[0];
    const newSession: any = {
      user_id: currentUser.email,
      name: currentUser.name,
      date: today,
      check_in_time: new Date().toLocaleTimeString(),
      location: location.label, // keeping for backwards compatibility
      check_in_location: JSON.stringify(location),
      lat: location.lat,
      lng: location.lng,
      status: 'Present',
      is_half_day: 0
    };

    if (isMockLocation) {
      newSession.status = 'Half Day';
      newSession.is_half_day = 1;
      newSession.notes = 'System Flag: Mock Location / Developer Mode Detected';
    } else if (location.reason) {
      newSession.status = 'Pending Approval';
      newSession.notes = 'Out of Bounds Reason: ' + location.reason;
    }

    // Check if already checked in
    const { data: existing } = await supabase
      .from('attendance_sessions')
      .select('*')
      .eq('user_id', currentUser.email)
      .eq('date', today)
      .order('created_at', { ascending: false })
      .limit(1);

    if (existing && existing.length > 0) {
      addNotification('You have already checked in today.', 'info');
      return;
    }

    if (!navigator.onLine) {
      const queue = JSON.parse(localStorage.getItem('offlineQueue') || '[]');
      queue.push({ type: 'check_in', payload: newSession });
      localStorage.setItem('offlineQueue', JSON.stringify(queue));
      addNotification('Offline: Check-in saved and will sync later', 'info');
      return;
    }

    const { error } = await supabase.from('attendance_sessions').insert([newSession]);

    if (error) {
      addNotification('Error checking in: ' + error.message, 'error');
    } else {
      addNotification('Checked In Successfully', 'success');
      
      // Dispatch notification to admins
      await sendNotification('all', 'Employee Checked In', `${currentUser.name || currentUser.email} has checked in.`, 'info');
      
      if (typeof window !== 'undefined' && (window as any).AndroidApp) {
        try {
          if ((window as any).AndroidApp.startTrackingWithGeofence && officeLat && officeLng && radius) {
            (window as any).AndroidApp.startTrackingWithGeofence(currentUser.email, officeLat, officeLng, radius);
          } else {
            (window as any).AndroidApp.startTracking(currentUser.email);
          }
        } catch(e) {
          console.error('Bridge Error: ', e);
        }
      }
      fetchData();
    }
  };

  const handleCheckOut = async (location: { lat: number; lng: number; label: string }) => {
    const today = new Date().toISOString().split('T')[0];

    if (!navigator.onLine) {
      const queue = JSON.parse(localStorage.getItem('offlineQueue') || '[]');
      queue.push({
        type: 'check_out',
        payload: {
          user_id: currentUser.email,
          date: today,
          update: {
            check_out_time: new Date().toLocaleTimeString(),
            check_out_location: location.label 
          }
        }
      });
      localStorage.setItem('offlineQueue', JSON.stringify(queue));
      addNotification('Offline: Check-out saved and will sync later', 'info');
      
      if (typeof window !== 'undefined' && (window as any).AndroidApp) {
          (window as any).AndroidApp.stopTracking();
      }
      return;
    }

    const { data: sessions } = await supabase
      .from('attendance_sessions')
      .select('*')
      .eq('user_id', currentUser.email)
      .eq('date', today)
      .order('created_at', { ascending: false })
      .limit(1);

    const currentSession = sessions && sessions.length > 0 ? sessions[0] : null;

    if (currentSession) {
      if (typeof window !== 'undefined' && (window as any).AndroidApp) {
          (window as any).AndroidApp.stopTracking();
      }

      const { error } = await supabase.from('attendance_sessions').update({ 
        check_out_time: new Date().toLocaleTimeString(),
        check_out_location: location.label 
      }).eq('id', currentSession.id);

      if (error) {
         addNotification('Check-out failed: ' + error.message, 'error');
      } else {
         addNotification('Checked Out Successfully', 'success');
         
         // Dispatch notification to admins
         await sendNotification('all', 'Employee Checked Out', `${currentUser.name || currentUser.email} has completed their shift.`, 'info');
         
         fetchData();
      }
    } else {
      addNotification('No check-in record found for today.', 'error');
    }
  };

  const handleBreakStart = async (type: string = '1-Hour Break') => {
    const today = new Date().toISOString().split('T')[0];
    const { data: sessions } = await supabase
      .from('attendance_sessions')
      .select('*')
      .eq('user_id', currentUser.email)
      .eq('date', today)
      .is('check_out_time', null)
      .order('created_at', { ascending: false })
      .limit(1);

    const currentSession = sessions && sessions.length > 0 ? sessions[0] : null;

    if (currentSession) {
      if (typeof window !== 'undefined' && (window as any).AndroidApp) {
          (window as any).AndroidApp.stopTracking();
      }

      if (type === 'Go Out' || type === 'Half Day') {
        await supabase.from('tasks').insert([{
          title: type + ' Request: ' + currentUser.name,
          description: 'User ' + currentUser.name + ' requested ' + type + ' on ' + today + '.',
          assigned_to: 'Admin',
          priority: type === 'Go Out' ? 'High' : 'Medium',
          status: 'Pending',
          due_date: new Date().toISOString()
        }]);
        addNotification(type + ' request sent to Admin. Tracking paused.', 'info');
      } else {
        addNotification(type + ' started. Tracking paused.', 'info');
      }

      await supabase.from('attendance_sessions').update({ 
        break_start_time: new Date().toLocaleTimeString(),
        status: type === 'Go Out' ? 'Field Work' : (type === 'Half Day' ? 'Half Day Pending' : 'On Break')
      }).eq('id', currentSession.id);
      
      fetchData();
    }
  };

  const handleBreakEnd = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data: sessions } = await supabase
      .from('attendance_sessions')
      .select('*')
      .eq('user_id', currentUser.email)
      .eq('date', today)
      .is('check_out_time', null)
      .order('created_at', { ascending: false })
      .limit(1);

    const currentSession = sessions && sessions.length > 0 ? sessions[0] : null;

    if (currentSession) {
      await supabase.from('attendance_sessions').update({ break_end_time: new Date().toLocaleTimeString() }).eq('id', currentSession.id);
      addNotification('Break ended. Tracking resumed.', 'success');
      
      const officeLocation = locations.find((l: any) => l.name === currentUser.office_location);
      if (typeof window !== 'undefined' && (window as any).AndroidApp) {
        if ((window as any).AndroidApp.startTrackingWithGeofence && officeLocation) {
          (window as any).AndroidApp.startTrackingWithGeofence(currentUser.email, officeLocation.lat, officeLocation.lng, officeLocation.radius || 500);
        } else {
          (window as any).AndroidApp.startTracking(currentUser.email);
        }
      }
      fetchData();
    }
  };


  const renderContent = () => {
    switch (currentView) {
      case 'Dashboard':
        if (currentUser.role === 'CEO') return <CEODashboard currentUser={currentUser} employees={employees} onNavigate={setCurrentView} />;
        return <Dashboard employees={employees} currentUser={currentUser} onNavigate={setCurrentView} />;
      case 'Live Tracking':
        return <LiveTracking currentUser={currentUser} locations={locations} userRole={currentUser.role} />;
      case 'Timesheets':
        return <TimesheetEntry currentUser={currentUser} />;
      case 'Clients':
        return <VisitorLog currentUser={currentUser} employees={employees} />;
      case 'Client_Kiosk':
        return <VisitorCheckIn />;
      case 'Polls':
        return <Polls currentUser={currentUser} />;
      case 'Admin Notifications':
        return <AdminNotifications currentUser={currentUser} />;
      case 'Virtual Machine':
        return <VirtualMachine />;

      case 'Roles':
        if (['Super Admin', 'Master Admin', 'Admin', 'Company Admin', 'Site Admin', 'Site Manager'].includes(currentUser.role)) {
          return (
            <RoleManagement
              roles={roles}
              currentUser={currentUser}
              onSaveRole={roleHandler.save} 
              onDeleteRole={roleHandler.delete} 
            />
          );
        }
        return <div className="p-6">Access Denied</div>;
      case 'Audit Logs':
        return <AuditLogViewer currentUser={currentUser} employees={employees} />;
      case 'Dillo Browser':
        return <DilloBrowser />;
      case 'Employee':
        if (['Super Admin', 'Master Admin', 'Admin', 'Company Admin', 'Site Admin', 'Site Manager'].includes(currentUser.role)) {
          return (
            <UserManagement
              users={employees} // Replaced userDatabase with employees
              roles={roles.map((r: any) => r.name || r.role || r)}
              currentUser={currentUser}
              teams={teams.map((t: any) => t.name || t.team || t)}
              locations={locations.map((l: any) => l.name || l.location || l)}
              shifts={shifts} // Passed shifts prop
              onUpdatePassword={handleAdminPasswordUpdate}
              onUpdateUser={handleUpdateUser}
              onCreateUser={handleCreateUser}
              onApproveUser={handleApproveUser}
              onDeleteUser={handleDeleteUser}
            />
          );
        } else {
          return <GenericView title="Employee Directory" data={employees} schema={employeeSchema} onSave={employeeHandler.save} onDelete={employeeHandler.delete} />;
        }
        case 'Teams':
        return <GenericView title="Team Management" data={teams.map(t => ({ id: t, name: t }))} schema={teamSchema} onSave={async (item) => {
          if (teams.includes(item.name)) return;
          const { error } = await supabase.from('teams').insert([{ id: Date.now().toString(), name: item.name }]);
          if (!error) {
            setTeams(prev => [...prev, item.name]);
            addNotification('Team added', 'success');
          } else addNotification('Failed to add team', 'error');
        }} onDelete={async (id) => {
          const { error } = await supabase.from('teams').delete().eq('name', id);
          if (!error) {
            setTeams(prev => prev.filter((t: string) => t !== id));
            addNotification('Team deleted', 'info');
          } else addNotification('Failed to delete team', 'error');
        }} />;
      case 'Attendance Report':
        return <AttendanceReport sessions={attendanceSessions} users={employees} teams={teams} />;

      case 'Task':
        if (['Super Admin', 'Master Admin', 'Admin', 'Company Admin', 'Site Admin', 'Site Manager', 'Manager', 'Project Manager', 'HR'].includes(currentUser.role)) {
            const dynamicTaskSchema = [...taskSchema];
            dynamicTaskSchema[1] = { name: 'assigned_to', label: 'Assign To', type: 'select', options: employees.map(e => e.email) };
            return <GenericView title="Task Management" data={tasks} schema={dynamicTaskSchema} onSave={taskHandler.save} onDelete={taskHandler.delete} />;
        } else {
          return <UserTaskView tasks={tasks} userName={currentUser.name} onUpdateTask={taskHandler.save} />;
        }

      case 'Attendance':
        if (!isFaceRegistered) {
          return (
            <FaceRegistration 
              userId={currentUser.email} 
              onComplete={(descriptor) => {
                setIsFaceRegistered(true);
                if (descriptor) {
                  setCurrentUser(prev => ({ ...prev, face_descriptor: descriptor }));
                }
              }} 
            />
          );
        }
        return (
          <FaceAttendance
            userId={currentUser.email}
            user={currentUser}
            locations={locations}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
            onBack={() => setCurrentView('Dashboard')}
          />
        );
      case 'AI Twin':
        return <DigitalTwinChat userRole={currentUser?.role} userId={currentUser?.email || 'default'} attendanceSessions={attendanceSessions} tasks={tasks} employees={employees} />;
      case 'Kiosk':
        return <ContinuousFaceScanner onBack={() => setCurrentView('Admin Panel')} />;
      case 'Leave':
        if (['Super Admin', 'Master Admin', 'Admin', 'Company Admin', 'Site Admin', 'Site Manager'].includes(currentUser.role)) {
          return <GenericView title="Leave Requests" data={leaves} schema={leaveSchema} onSave={leaveHandler.save} onDelete={leaveHandler.delete} />;
        } else {
          return <LeaveApplication userName={currentUser.name} leaves={leaves} onApply={leaveHandler.save} />;
        }
      case 'Chat':
        const chatUsers = employees.map(u => ({
          id: u.id || '',
          name: u.name,
          email: u.email,
          role: u.role,
          phone: u.phone || '',
          company: u.company,
          avatar: u.avatar
        }));
        return <ChatSystem currentUser={currentUser} users={chatUsers} />;

      case 'Shift':
        return <ShiftManagement />;
      case 'Work Location':
        return (
          <GenericView 
            title="Work Locations" 
            data={locations} 
            schema={locationSchema} 
            onSave={async (loc) => {
              const formattedLoc = { ...loc };
              if (formattedLoc.location && typeof formattedLoc.location === 'object') {
                  formattedLoc.lat = formattedLoc.location.lat;
                  formattedLoc.lng = formattedLoc.location.lng;
                  delete formattedLoc.location;
              }
              if (formattedLoc.geofence_radius) {
                  // The sqlite DB uses geofence_radius, so we don't rename it to radius.
                  formattedLoc.geofence_radius = Number(formattedLoc.geofence_radius);
              }
              return locationHandler.save(formattedLoc);
            }} 
            onDelete={locationHandler.delete} 
          />
        );
      case 'Integrations':
        return <GenericView title="System Integrations" data={integrations} schema={integrationSchema} onSave={integrationHandler.save} onDelete={integrationHandler.delete} />;
      case 'Travel Claims':
        return <TravelClaims user={currentUser} claims={claims} fetchClaims={fetchData} employees={employees} />;
      case 'Support Tickets':
        return <GenericView title="Support Tickets" data={tickets} schema={ticketSchema} onSave={ticketHandler.save} onDelete={ticketHandler.delete} />;


      case 'HelpDesk':
        return <HelpDesk currentUser={currentUser} employees={employees} onNotify={addNotification} />;
      case 'LMS':
        return <LMS currentUser={currentUser} />;
      case 'Onboarding':
        return <Onboarding currentUser={currentUser} employees={employees} />;
      case 'Recruitment':
        return <Recruitment currentUser={currentUser} />;
      case 'Violations':
          return <AttendanceExceptionsReview currentUser={currentUser} attendanceSessions={attendanceSessions} employees={employees} shifts={[]} />;
        case 'Performance':
        return <PerformanceReview currentUser={currentUser} employees={employees} />;
      case 'Directory':
        return <EmployeeDirectory currentUser={currentUser} roles={roles} />;
      case 'Calendar':
        return <TeamCalendar currentUser={currentUser} />;
      case 'Assets':
        return <AssetManager currentUser={currentUser} employees={employees} />;
      case 'Documents':
        return <DocumentCenter currentUser={currentUser} />;
      case 'Payroll':
        return <PayrollReport sessions={attendanceSessions} users={employees} teams={teams || []} currentUser={currentUser} />;
      case 'Admin Panel':
        return (
          <>
            <AdminPanel onNotify={addNotification} onNavigate={setCurrentView} currentUser={currentUser} users={employees} shifts={shifts} />
          </>
        );
      case 'HR Panel':
        return <HRPanel currentUser={currentUser} notifications={notifications} addNotification={addNotification} onNavigate={setCurrentView} />;
      case 'Manager Dashboard':
        return <ManagerDashboard currentUser={currentUser} onNavigate={setCurrentView} />;
      case 'Accountant Dashboard':
        return <AccountantDashboard onNavigate={setCurrentView} currentUser={currentUser} />;
      case 'Announcements':
        return <AnnouncementBoard isAdmin={['Super Admin', 'Master Admin', 'Admin', 'Company Admin', 'Site Admin', 'Site Manager'].includes(currentUser.role)} />;
      case 'Account':
        return <AccountView user={currentUser} onSave={(updated) => {
          setCurrentUser(updated);
          addNotification('Profile updated successfully', 'success');
        }} />;
      default:
        return null;
    }
  };

  // Offline fallback is now rendered inside the main app layout as a toast overlay

  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/qr-register')) {
    return <VisitorCheckIn onNotify={addNotification} />;
  }

  if (typeof window !== 'undefined' && window.location.pathname !== '/' && !window.location.pathname.startsWith('/qr-register')) {
    return <NotFound404 />;
  }

  if (!isLoggedIn) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        onSignup={handleSignup}
        onRequestPasswordReset={handlePasswordResetRequest}
        onOTPLogin={async (email) => { alert('OTP Login not implemented for ' + email); }}
        onVerifyUser={verifyUserExists}
        onRequestEmergencyAccess={handleRequestEmergencyAccess}
        error={authError}
      />
    );
  }

  if (isMaintenanceMode && !isBypassed) {
    const isAdmin = currentUser?.role === 'Super Admin' || currentUser?.role === 'Master Admin';
    return <MaintenanceScreen isAdmin={isAdmin} onBypass={() => setIsBypassed(true)} />;
  }

  if (isDeveloperMode) {
    return (
      <div className="min-h-[100dvh] pt-12 pb-4 bg-[#0B1120] flex flex-col justify-center items-center p-4" style={{ minHeight: windowHeight ? `${windowHeight}px` : '100dvh' }}>
        <div className="bg-white rounded-2xl shadow-[0_0_40px_rgba(255,0,0,0.2)] p-8 max-w-md w-full text-center border-t-4 border-red-600">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">Security Alert</h2>
          <p className="text-gray-600 mb-2 text-sm">Developer Mode / USB Debugging is enabled on this device.</p>
          <p className="text-red-600 font-medium mb-6 text-sm">If you are not an Admin, please turn off Developer Mode in your device settings to continue using the app.</p>
          <input 
            type="password" 
            placeholder="Admin Override Password"
            className="w-full p-4 border border-gray-300 rounded-xl mb-4 bg-gray-50 focus:ring-2 focus:ring-[#005AAC] focus:border-transparent outline-none transition-all"
            value={devModePassword}
            onChange={(e) => setDevModePassword(e.target.value)}
          />
          <button 
            className="w-full bg-[#005AAC] hover:bg-[#004a8f] text-white py-4 rounded-xl font-bold transition-all shadow-lg active:scale-95"
            onClick={() => {
              if (devModePassword === 'harshithadmin@2010') {
                setIsDeveloperMode(false);
              } else {
                alert('Invalid Password');
              }
            }}
          >
            Override & Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col font-sans text-gray-900 bg-gray-100" style={{ minHeight: windowHeight ? `${windowHeight}px` : '100vh', height: windowHeight ? `${windowHeight}px` : '100vh' }}>
      


      <Header 
        user={currentUser}
        onLogout={handleLogout}
        onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar 
          currentView={currentView}
          onNavigate={setCurrentView}
          userRole={currentUser.role}
          userAvatar={currentUser.avatar}
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          onLogout={handleLogout}
        />
        <main className="w-full flex flex-col relative" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          {renderContent()}
        </main>
      </div>

      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
        {notifications.map((n) => (
          <div key={n.id} className={`px-4 py-3 rounded-lg shadow-xl text-white font-medium text-sm flex items-center gap-3 transition-all transform translate-y-0 opacity-100 pointer-events-auto ${n.type === 'error' ? 'bg-red-600' : n.type === 'success' ? 'bg-green-600' : n.type === 'warning' ? 'bg-orange-500' : 'bg-blue-600'}`}>
            {n.type === 'error' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            {n.type === 'success' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            {n.type === 'info' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            {n.message}
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
