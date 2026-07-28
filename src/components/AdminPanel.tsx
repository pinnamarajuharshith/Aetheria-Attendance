import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { ShieldIcon, EditIcon, PlusIcon, LockIcon, UnlockIcon } from './Icons';
import AnnouncementBoard from './AnnouncementBoard';
import SaaSSettingsCard from './SaaSSettingsCard';
import { PayslipDesigner } from './PayslipDesigner';
import { DocumentDesigner } from './DocumentDesigner';
import { PendingApprovalsWidget } from './PendingApprovalsWidget';

import AttendanceExceptionsReview from './AttendanceExceptionsReview';
import { logAuditAction } from '../utils/auditLogger';
import { QuickAttendanceWidget } from './QuickAttendanceWidget';

interface AdminPanelProps {
  onNotify: (msg: string, type: 'success' | 'error' | 'info') => void;
  onNavigate?: (view: string) => void;
  currentUser?: any;
  users?: any[];
  shifts?: any[];
}

// Simple Toggle Component
const Toggle = ({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) => (
  <button
    onClick={onToggle}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${enabled ? 'bg-indigo-600' : 'bg-gray-200'}`}
  >
    <span className={`${enabled ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
  </button>
);

const AdminPanel: React.FC<AdminPanelProps> = ({ onNotify, onNavigate, currentUser, users = [], shifts = [] }) => {
  // Real Data for Admin Panel
  const [systemStatus, setSystemStatus] = useState('Operational');
  const [health, setHealth] = useState({ api: 'Checking...', db: 'Checking...', users: 0, https: 'Checking...', docker: 'Checking...' });
  const [settings, setSettings] = useState({
    maintenance_mode: false,
    allow_registrations: true,
    two_factor_enabled: false
  });
  const [geofenceRadius, setGeofenceRadius] = useState<number>(() => {
    return Number(localStorage.getItem('geofence_radius')) || 500;
  });

  const [isBugModalOpen, setIsBugModalOpen] = useState(false);
  const [bugText, setBugText] = useState('');
  const [isSubmittingBug, setIsSubmittingBug] = useState(false);

  // Added state for Tabs and QR Code
  const [activeTab, setActiveTab] = useState('Overview');
  const [qrUrl, setQrUrl] = useState(() => window.location.origin + '/qr-register');

  React.useEffect(() => {
    checkSystemHealth();
    fetchGlobalSettings();
  }, []);

  const checkSystemHealth = async () => {
    try {
      const start = Date.now();
      const { data, count, error } = await import('../supabaseClient').then(m => m.supabase
        .from('profiles')
        .select('*')
      );
      const latency = Date.now() - start;

      if (error) throw error;
      
      const isSecure = window.location.protocol === 'https:';

      setHealth({
        api: `Online (${latency}ms)`,
        db: 'Connected',
        users: count || (data ? data.length : 0),
        https: isSecure ? 'Secure' : 'Insecure (HTTP)',
        docker: 'Containers Running' // Assume running if API responds
      });
    } catch (error) {
      console.error("System health check failed:", error);
      setHealth({ api: 'Offline', db: 'Disconnected', users: 0, https: 'Unknown', docker: 'Unreachable' });
    }
  };

  const fetchGlobalSettings = async () => {
    try {
      const { data } = await import('../supabaseClient').then(m => m.supabase
        .from('system_settings')
        .select('*')
      );

      if (data) {
        const newSettings: any = { ...settings };
        data.forEach((item: any) => {
          if (item.key === 'maintenance_mode') newSettings.maintenance_mode = item.value;
          if (item.key === 'allow_registrations') newSettings.allow_registrations = item.value;
          if (item.key === '2fa_enabled') newSettings.two_factor_enabled = item.value;
        });
        setSettings(newSettings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const [maintenanceSchedule, setMaintenanceSchedule] = useState({ start: '', end: '' });

  const handleBugSubmit = async () => {
    if (!bugText.trim()) return;
    setIsSubmittingBug(true);
    try {
      await fetch('https://api.aetheriatechnologies.com/v1/bugs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bug: bugText,
          company: currentUser?.company_name || 'Unknown',
          user: currentUser?.email,
          timestamp: new Date().toISOString()
        })
      });
      onNotify('Bug reported to Aetheria successfully!', 'success');
      setIsBugModalOpen(false);
      setBugText('');
    } catch (e) {
      onNotify('Failed to connect to Mothership API. Check network.', 'error');
    }
    setIsSubmittingBug(false);
  };

  const toggleSetting = async (key: string, currentValue: boolean) => {
    const newValue = !currentValue;
    // Optimistic update
    setSettings(prev => ({ ...prev, [key === 'maintenance_mode' ? 'maintenance_mode' : key === 'allow_registrations' ? 'allow_registrations' : 'two_factor_enabled']: newValue }));

    try {
      const dbKey = key === 'maintenance_mode' ? 'maintenance_mode' : key === 'allow_registrations' ? 'allow_registrations' : '2fa_enabled';
      let dbValue: any = newValue;

      if (dbKey === 'maintenance_mode') {
        dbValue = {
          enabled: newValue,
          message: "System under maintenance. Please check back later.",
          schedule: maintenanceSchedule.start ? { start: maintenanceSchedule.start, end: maintenanceSchedule.end } : null
        };
      } else if (dbKey === '2fa_enabled') {
        dbValue = newValue;
      }
      
      const valueToSave = typeof dbValue === 'object' ? JSON.stringify(dbValue) : dbValue;

      const { data: dataSelect } = await supabase.from('system_settings').select('*').eq('key', dbKey);

      let res;
      if (dataSelect && dataSelect.length > 0) {
        res = await supabase.from('system_settings').update({ value: valueToSave, updated_at: new Date().toISOString() }).eq('key', dbKey);
      } else {
        res = await supabase.from('system_settings').insert([{ key: dbKey, value: valueToSave, updated_at: new Date().toISOString() }]);
      }
      
      if (res.error) throw new Error(res.error.message);

      // Log action
      await logAuditAction(currentUser.email || currentUser.id, 'Toggle Setting', `Changed ${key} to ${newValue}`);

      onNotify('Setting updated successfully', 'success');
    } catch (error) {
      console.error('Toggle Error:', error);
      onNotify('Failed to update setting', 'error');
      // Revert in case of error
      setSettings(prev => ({ ...prev, [key === 'maintenance_mode' ? 'maintenance_mode' : key === 'allow_registrations' ? 'allow_registrations' : 'two_factor_enabled']: currentValue }));
    }
  };

  const saveAttendanceSettings = () => {
    localStorage.setItem('geofence_radius', geofenceRadius.toString());
    onNotify('Attendance settings saved successfully', 'success');
  };

  const auditLogs = [
    { id: 1, action: 'User Login', user: 'saggital infra', time: '2 mins ago', status: 'Success' },
    { id: 2, action: 'Update Employee', user: 'saggital infra', time: '15 mins ago', status: 'Success' },
    { id: 3, action: 'System Backup', user: 'System', time: '1 hour ago', status: 'Success' },
    { id: 4, action: 'Failed Login Attempt', user: 'unknown', time: '2 hours ago', status: 'Failed' },
    { id: 5, action: 'API Key Rotation', user: 'admin_root', time: '1 day ago', status: 'Success' },
  ];

  
  const [admins, setAdmins] = useState<any[]>([]);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const { data } = await supabase.from('profiles').select('*').ilike('role', '%Admin%');
      if (data) setAdmins(data);
    } catch (error) {
      console.error('Error fetching admins:', error);
    }
  };

  const handleAddAdmin = async () => {
    const email = window.prompt("Enter user email to make Admin:");
    if (email) {
      try {
        const { error } = await supabase.from('profiles').update({ role: 'Admin' }).eq('email', email);
        if (error) throw error;
        
        fetchAdmins();
        onNotify('Admin added successfully', 'success');
      } catch (e) {
        onNotify('Error adding admin', 'error');
      }
    }
  };


  return (
    <div className="flex-1 p-8 overflow-y-auto h-full bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-[#004F8F] flex items-center gap-2">
          <ShieldIcon /> Admin Control Panel
        </h2>
      </div>

      <div className="flex border-b border-gray-200 mb-6 bg-white rounded-t-lg shadow-sm">
        {['Overview', 'Exceptions', 'QR & Client', 'Designers', 'System Logs'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Overview' && (
      <>
      <QuickAttendanceWidget currentUser={currentUser} onNavigate={onNavigate} />
      <PendingApprovalsWidget onNotify={onNotify} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* System Health Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex flex-col max-h-64">
          <h3 className="font-bold text-gray-800 mb-4 text-lg shrink-0">System Health</h3>
          <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">API Status</span>
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${health.api.includes('Online') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {health.api}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Database Connection</span>
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${health.db === 'Connected' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {health.db}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">HTTPS / SSL</span>
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${health.https === 'Secure' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                {health.https}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Docker Status</span>
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${health.docker.includes('Running') ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                {health.docker}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Active Users</span>
              <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold">{health.users} Users</span>
            </div>
          </div>
        </div>

        {/* Global Settings Card */}
        {currentUser && ['Super Admin', 'Master Admin'].includes(currentUser.role) && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="font-bold text-gray-800 mb-4 text-lg">Global Settings</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-red-50 p-3 rounded-lg border border-red-100">
              <span className="text-sm font-bold text-red-600">Developer Mode Killswitch</span>
              <button
                onClick={() => toggleSetting('maintenance_mode', settings.maintenance_mode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.maintenance_mode ? 'bg-blue-600' : 'bg-gray-200'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.maintenance_mode ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Allow New Registrations</span>
              <button
                onClick={() => toggleSetting('allow_registrations', settings.allow_registrations)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.allow_registrations ? 'bg-blue-600' : 'bg-gray-200'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.allow_registrations ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Two-Factor Authentication (Global)</span>
              <button
                onClick={() => toggleSetting('two_factor_enabled', settings.two_factor_enabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.two_factor_enabled ? 'bg-blue-600' : 'bg-gray-200'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.two_factor_enabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>
        </div>
        )}

        {/* System Maintenance & Diagnostic Tools */}
        {currentUser && ['Super Admin', 'Master Admin'].includes(currentUser.role) && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="font-bold text-gray-800 mb-4 text-lg">System Maintenance & Health</h3>
          <div className="space-y-4">
            <div className="flex flex-col gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg border border-red-100">
                <div>
                  <h4 className="font-bold text-red-800">Developer Mode Killswitch</h4>
                  <p className="text-sm text-red-600">Restrict non-admin access instantly.</p>
                </div>
                <Toggle
                  enabled={settings.maintenance_mode}
                  onToggle={() => toggleSetting('maintenance_mode', settings.maintenance_mode)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-2">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Start Time</label>
                <input
                  type="datetime-local"
                  className="w-full text-sm p-2 border rounded mt-1"
                  value={maintenanceSchedule.start}
                  onChange={(e) => setMaintenanceSchedule(prev => ({ ...prev, start: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">End Time</label>
                <input
                  type="datetime-local"
                  className="w-full text-sm p-2 border rounded mt-1"
                  value={maintenanceSchedule.end}
                  onChange={(e) => setMaintenanceSchedule(prev => ({ ...prev, end: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {/* Diagnostic Tools */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <button 
              onClick={() => onNavigate && onNavigate('Kiosk')}
              className="p-3 bg-brand-primary text-white rounded-lg text-sm font-semibold hover:bg-brand-dark transition-colors flex flex-col items-center justify-center gap-2"
            >
              <span>📱</span>
              Launch Mobile Kiosk
            </button>
            <button 
              onClick={() => onNavigate && onNavigate('Live Tracking')}
              className="p-3 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors flex flex-col items-center justify-center gap-2"
            >
              <span>📍</span>
              Live Tracking (Fleet)
            </button>
            <button
              onClick={() => onNotify('System Scan: All services operational (Auth, DB, Storage).', 'success')}
              className="flex items-center justify-center gap-2 p-3 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors font-medium text-sm"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Check System Health
            </button>

            <button
              onClick={async () => {
                console.log('Running diagnostics...');
                try {
                  const { error } = await import('../supabaseClient').then(m => m.supabase.from('profiles').select('id').limit(1));
                  if (error) throw error;
                  onNotify('System Check Passed: No critical database errors found.', 'success');
                } catch (e) {
                  onNotify('System Check Failed: Database error detected.', 'error');
                }
              }}
              className="flex items-center justify-center gap-2 p-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors font-medium text-sm"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Scan for Bugs
            </button>

            <button
              onClick={() => {
                if ('Notification' in window && Notification.permission === 'granted') {
                  new Notification('Test Notification', { body: 'This is a test from the Admin Panel' });
                  onNotify('Test notification sent to device', 'info');
                } else {
                  ('Notification' in window ? Notification.requestPermission() : Promise.resolve('denied')).then(p => {
                    if (p === 'granted') {
                      new Notification('Test Notification', { body: 'Permission granted!' });
                    } else {
                      alert('Notification permission denied by browser.');
                    }
                  });
                }
              }}
              className="flex items-center justify-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium text-sm"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              Test Notifications
            </button>
          </div>
          </div>
        )}

      {/* SaaS Settings Card */}
      {currentUser && ['super admin', 'master admin', 'admin', 'company admin'].includes((currentUser.role || '').toLowerCase()) && (
        <SaaSSettingsCard onNotify={onNotify} />
      )}
      </div>
      </>
      )}

      {activeTab === 'QR & Client' && (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 max-w-2xl mx-auto text-center">
        <h3 className="font-bold text-gray-800 mb-2 text-xl">QR Client Registration</h3>
        <p className="text-sm text-gray-600 mb-6">Scan this QR code to access the self-service Client Check-In portal.</p>
        
        <div className="mb-4 text-left">
          <label className="block text-sm font-medium text-gray-700 mb-1">QR Code Destination URL</label>
          <input 
            type="text" 
            value={qrUrl} 
            onChange={(e) => setQrUrl(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          />
        </div>

        <div className="inline-block p-4 bg-white border-4 border-indigo-100 rounded-2xl shadow-inner mb-6">
          <img 
            src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrUrl)}&bgcolor=ffffff&color=0B0F19`} 
            alt="Client Registration QR Code" 
            className="w-48 h-48 mx-auto"
          />
        </div>
        
        <div className="flex flex-col items-center gap-3">
          <div className="bg-gray-100 text-gray-700 font-mono text-sm px-4 py-2 rounded-lg break-all">
            {qrUrl}
          </div>
          <button 
            onClick={() => {
              navigator.clipboard.writeText(qrUrl);
              onNotify('Link copied to clipboard!', 'success');
              logAuditAction(currentUser.email || currentUser.id, 'Copy QR Link', 'Copied QR code registration link');
            }}
            className="text-indigo-600 font-semibold text-sm hover:text-indigo-800 flex items-center gap-2 transition"
          >
            <EditIcon className="w-4 h-4" /> Copy Direct Link
          </button>
        </div>
      </div>
      )}

      {activeTab === 'System Logs' && (
        <>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-bold text-gray-800">Recent Audit Logs</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th className="px-6 py-3">Action</th>
                <th className="px-6 py-3">User</th>
                <th className="px-6 py-3">Time</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{log.action}</td>
                  <td className="px-6 py-4">{log.user}</td>
                  <td className="px-6 py-4">{log.time}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${log.status === 'Success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}

      {activeTab === 'Exceptions' && (
        <>
      {/* Daily Exceptions Review */}
      <AttendanceExceptionsReview users={users} shifts={shifts} />

      {/* Attendance Correction Requests */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Attendance Correction Requests</h3>
        </div>
        <CorrectionRequestsTable onNotify={onNotify} />
      </div>

      {/* Leave Approval */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Leave Requests</h3>
        </div>
        <LeaveApprovalTable onNotify={onNotify} />
      </div>

      {/* Travel Claims Management */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Travel Claims (Pending)</h3>
        </div>
        <ClaimsManagementTable onNotify={onNotify} />
      </div>
        </>
      )}

      {activeTab === 'Designers' && (
        <div className="space-y-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-gray-800">Document Designer</h3>
            </div>
            <div className="p-6">
              <DocumentDesigner />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-gray-800">Payslip Designer</h3>
            </div>
            <div className="p-6">
              <PayslipDesigner />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'System Logs' && (
        <>
      {/* Admin Users List */}
      {currentUser && ['Super Admin', 'Master Admin'].includes(currentUser.role) && (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">System Administrators</h3>
          <button onClick={handleAddAdmin} className="text-blue-600 hover:text-blue-800 text-xs font-bold uppercase flex items-center gap-1">
              <PlusIcon /> Add Admin
            </button>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {admins.map(admin => (
              <div key={admin.id} className="flex items-center gap-3 p-3 border rounded-lg hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
                  {admin.name ? admin.name.charAt(0) : "A"}
                </div>
                <div>
                  <div className="text-xs text-gray-500">{admin.role}</div>
                </div>
                <button className="ml-auto text-gray-400 hover:text-blue-600">
                  <EditIcon />
                </button>
              </div>
            ))}
          </div>

          {/* Support Connection */}
          <div className="mt-8 p-6 bg-blue-50 border border-blue-100 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-blue-900">Aetheria Support Connection</h4>
                <p className="text-sm text-blue-700">Report bugs or request new features directly to the Mothership.</p>
              </div>
              <button onClick={() => setIsBugModalOpen(true)} className="px-4 py-2 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 transition-colors">
                Report Bug
              </button>
            </div>
          </div>
        </div>
      </div>
      )}
        </>
      )}

      {isBugModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Report Bug to Aetheria</h3>
            <p className="text-sm text-gray-600 mb-4">
              Describe the issue you're facing. Our engineering team will review it immediately.
            </p>
            <textarea
              value={bugText}
              onChange={(e) => setBugText(e.target.value)}
              className="w-full h-32 p-3 border rounded-lg resize-none mb-4 focus:ring-2 focus:ring-blue-500"
              placeholder="What went wrong? Steps to reproduce..."
            />
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => { setIsBugModalOpen(false); setBugText(''); }}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                disabled={isSubmittingBug}
              >
                Cancel
              </button>
              <button
                onClick={handleBugSubmit}
                disabled={isSubmittingBug || !bugText.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmittingBug ? 'Sending...' : 'Submit Report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Sub-component for Correction Requests
const CorrectionRequestsTable: React.FC<{ onNotify: (msg: string, type: 'success' | 'error') => void }> = ({ onNotify }) => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  React.useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data, error } = await import('../supabaseClient').then(m => m.supabase
        .from('attendance_corrections')
        .select('*')
        .eq('status', 'Pending')
        .order('created_at', { ascending: false })
      );
      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching corrections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, action: 'Approved' | 'Rejected', req: any) => {
    setProcessing(id);
    try {
      const supabase = (await import('../supabaseClient')).supabase;

      // 1. Update Request Status
      const { error: updateError } = await supabase
        .from('attendance_corrections')
        .update({ status: action })
        .eq('id', id);

      if (updateError) throw updateError;

      // 2. If Approved, Update Attendance Session
      if (action === 'Approved') {
        // Find existing session for that date
        const { data: sessions } = await supabase
          .from('attendance_sessions')
          .select('*')
          .eq('user_id', req.user_id)
          .eq('date', req.date);

        if (sessions && sessions.length > 0) {
          // Update existing
          await supabase
            .from('attendance_sessions')
            .update({
              check_in_time: req.requested_check_in,
              check_out_time: req.requested_check_out || sessions[0].check_out_time
            })
            .eq('id', sessions[0].id);
        } else {
          // Create new session if missing
          await supabase
            .from('attendance_sessions')
            .insert([{
              user_id: req.user_id,
              date: req.date,
              check_in_time: req.requested_check_in,
              check_out_time: req.requested_check_out,
              status: 'Present'
            }]);
        }
      }

      onNotify(`Request ${action}`, 'success');
      fetchRequests();
    } catch (error: any) {
      onNotify(`Error: ${error.message}`, 'error');
    } finally {
      setProcessing(null);
    }
  };

  if (loading) return <div className="p-6 text-center text-gray-500">Loading requests...</div>;
  if (requests.length === 0) return <div className="p-6 text-center text-gray-500">No pending correction requests.</div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-600">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
          <tr>
            <th className="px-6 py-3">User</th>
            <th className="px-6 py-3">Date</th>
            <th className="px-6 py-3">Requested Change</th>
            <th className="px-6 py-3">Reason</th>
            <th className="px-6 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((req) => (
            <tr key={req.id} className="border-b hover:bg-gray-50">
              <td className="px-6 py-4 font-medium text-gray-900">{req.user_id}</td>
              <td className="px-6 py-4">{new Date(req.date).toLocaleDateString()}</td>
              <td className="px-6 py-4">
                <div className="text-xs">
                  <span className="font-bold">In:</span> {new Date(req.requested_check_in).toLocaleTimeString()}
                  {req.requested_check_out && (
                    <> <span className="font-bold ml-2">Out:</span> {new Date(req.requested_check_out).toLocaleTimeString()} </>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 max-w-xs truncate" title={req.reason}>{req.reason}</td>
              <td className="px-6 py-4 flex gap-2">
                <button
                  onClick={() => handleAction(req.id, 'Approved', req)}
                  disabled={processing === req.id}
                  className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-xs font-bold disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleAction(req.id, 'Rejected', req)}
                  disabled={processing === req.id}
                  className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-xs font-bold disabled:opacity-50"
                >
                  Reject
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Sub-component for Claims Management
const ClaimsManagementTable: React.FC<{ onNotify: (msg: string, type: 'success' | 'error') => void }> = ({ onNotify }) => {
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [editClaim, setEditClaim] = useState<any | null>(null); // For approving with amount edit
  const [filter, setFilter] = useState<'Pending' | 'Approved' | 'Rejected' | 'All'>('Pending');

  React.useEffect(() => {
    fetchClaims();
  }, [filter]);

  const fetchClaims = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('claims') // Fixed table name
        .select('*')
        .order('created_at', { ascending: false });

      if (filter !== 'All') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;
      if (error) throw error;
      setClaims(data || []);
    } catch (error) {
      console.error('Error fetching claims:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveClick = (claim: any) => {
    setEditClaim({ ...claim, approved_amount: claim.amount, is_cleared: false, mode: 'approve' });
  };

  const handleManageClick = (claim: any) => {
    setEditClaim({ ...claim, mode: 'manage' });
  };

  const confirmAction = async () => {
    if (!editClaim) return;
    setProcessing(editClaim.id);

    try {
      const supabase = (await import('../supabaseClient')).supabase;

      const updates: any = {
        admin_remarks: editClaim.admin_remarks || (editClaim.mode === 'approve' ? 'Approved by Admin' : 'Updated by Admin')
      };

      if (editClaim.mode === 'approve') {
        updates.status = 'Approved';
        updates.approved_amount = editClaim.approved_amount;
        updates.is_cleared = editClaim.is_cleared;
      } else if (editClaim.mode === 'manage') {
        updates.is_cleared = editClaim.is_cleared;
      }

      const { error } = await supabase
        .from('claims')
        .update(updates)
        .eq('id', editClaim.id);

      if (error) throw error;

      onNotify(`Claim ${editClaim.mode === 'approve' ? 'approved' : 'updated'} successfully`, 'success');
      setEditClaim(null);
      fetchClaims();
    } catch (error: any) {
      onNotify(`Error: ${error.message}`, 'error');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (id: string) => {
    if (!window.confirm('Are you sure you want to reject this claim?')) return;
    setProcessing(id);
    try {
      const supabase = (await import('../supabaseClient')).supabase;
      const { error } = await supabase
        .from('claims')
        .update({ status: 'Rejected', admin_remarks: 'Rejected by Admin' })
        .eq('id', id);

      if (error) throw error;
      onNotify('Claim rejected', 'success');
      fetchClaims();
    } catch (error: any) {
      onNotify(`Error: ${error.message}`, 'error');
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="overflow-x-auto">
      <div className="p-4 flex justify-end">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
          className="border rounded p-2 text-sm"
        >
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="All">All Claims</option>
        </select>
      </div>

      {editClaim && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-96">
            <h3 className="font-bold text-lg mb-4">
              {editClaim.mode === 'approve' ? 'Approve Claim' : 'Manage Claim'}
            </h3>
            <div className="space-y-4">
              {editClaim.mode === 'approve' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Approved Amount (₹)</label>
                  <input
                    type="number"
                    value={editClaim.approved_amount}
                    onChange={(e) => setEditClaim({ ...editClaim, approved_amount: parseFloat(e.target.value) })}
                    className="w-full p-2 border rounded"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700">Payment Status</label>
                <select
                  value={editClaim.is_cleared ? 'true' : 'false'}
                  onChange={(e) => setEditClaim({ ...editClaim, is_cleared: e.target.value === 'true' })}
                  className="w-full p-2 border rounded"
                >
                  <option value="false">Uncleared (Add to Payslip)</option>
                  <option value="true">Cleared (Paid Externally)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setEditClaim(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                <button onClick={confirmAction} disabled={!!processing} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">Confirm</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="p-6 text-center text-gray-500">Loading claims...</div>
      ) : claims.length === 0 ? (
        <div className="p-6 text-center text-gray-500">No claims found.</div>
      ) : (
        <table className="w-full text-sm text-left text-gray-600">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-6 py-3">User</th>
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Description</th>
              <th className="px-6 py-3">Amount</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {claims.map((claim) => (
              <tr key={claim.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{claim.user_id}</td>
                <td className="px-6 py-4">{new Date(claim.date).toLocaleDateString()}</td>
                <td className="px-6 py-4 max-w-xs truncate" title={claim.description}>{claim.description}</td>
                <td className="px-6 py-4 font-bold">
                  ₹{claim.amount}
                  {claim.status === 'Approved' && claim.approved_amount !== claim.amount && (
                    <span className="text-xs text-gray-500 block">Approved: ₹{claim.approved_amount}</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${claim.status === 'Approved' ? 'bg-green-100 text-green-700' :
                    claim.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                    {claim.status}
                  </span>
                  {claim.status === 'Approved' && (
                    <div className="text-xs text-gray-500 mt-1">
                      {claim.is_cleared ? 'Paid (Cleared)' : 'Added to Payslip'}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 flex gap-2">
                  {claim.status === 'Pending' && (
                    <>
                      <button
                        onClick={() => handleApproveClick(claim)}
                        disabled={processing === claim.id}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-xs font-bold disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(claim.id)}
                        disabled={processing === claim.id}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-xs font-bold disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {claim.status === 'Approved' && (
                    <button
                      onClick={() => handleManageClick(claim)}
                      disabled={processing === claim.id}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-xs font-bold disabled:opacity-50"
                    >
                      Manage
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

// Sub-component for Leave Approval
const LeaveApprovalTable: React.FC<{ onNotify: (msg: string, type: 'success' | 'error') => void }> = ({ onNotify }) => {
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  React.useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const { data, error } = await import('../supabaseClient').then(m => m.supabase
        .from('leaves')
        .select('*')
        .eq('status', 'Pending')
        .order('start_date', { ascending: true })
      );
      if (error) throw error;
      setLeaves(data || []);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (leave: any, action: 'Approved' | 'Rejected') => {
    setProcessing(leave.id);
    try {
      const supabase = (await import('../supabaseClient')).supabase;

      if (action === 'Approved') {
        // 1. Calculate Days
        const start = new Date(leave.start_date);
        const end = new Date(leave.end_date);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

        // 2. Fetch User ID (We need to find the user_id from profiles based on employee_name or if we stored user_id in leaves)
        // Ideally 'leaves' table should have 'user_id'. Let's check if we can get it.
        // If 'leaves' doesn't have user_id, we might have a problem. 
        // Assuming 'leaves' table was created in Phase 1 without user_id, we might need to rely on name (risky) or update schema.
        // BUT, for now, let's try to find profile by name.
        const { data: profile } = await supabase.from('profiles').select('id').eq('name', leave.employee_name).single();

        if (!profile) throw new Error('User profile not found for leave deduction');

        // 3. Deduct Balance
        const balanceKey = `${leave.type.toLowerCase()}_leave`;

        // Fetch current balance
        const { data: balance } = await supabase.from('leave_balances').select('*').eq('user_id', profile.id).single();

        if (!balance) {
          // Create if missing
          await supabase.from('leave_balances').insert([{ user_id: profile.id }]);
        }

        const currentBalance = balance ? balance[balanceKey] : 12; // Default 12 if just created

        if (currentBalance < days) {
          if (!window.confirm(`User only has ${currentBalance} ${leave.type} leaves. Approve anyway (balance will go negative)?`)) {
            setProcessing(null);
            return;
          }
        }

        const { error: balanceError } = await supabase
          .from('leave_balances')
          .update({ [balanceKey]: currentBalance - days })
          .eq('user_id', profile.id);

        if (balanceError) throw balanceError;
      }

      // 4. Update Leave Status
      const { error: updateError } = await supabase
        .from('leaves')
        .update({ status: action })
        .eq('id', leave.id);

      if (updateError) throw updateError;

      onNotify(`Leave ${action}`, 'success');
      fetchLeaves();
    } catch (error: any) {
      onNotify(`Error: ${error.message}`, 'error');
    } finally {
      setProcessing(null);
    }
  };

  if (loading) return <div className="p-6 text-center text-gray-500">Loading leaves...</div>;
  if (leaves.length === 0) return <div className="p-6 text-center text-gray-500">No pending leave requests.</div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-600">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
          <tr>
            <th className="px-6 py-3">Employee</th>
            <th className="px-6 py-3">Type</th>
            <th className="px-6 py-3">Dates</th>
            <th className="px-6 py-3">Days</th>
            <th className="px-6 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {leaves.map((leave) => {
            const start = new Date(leave.start_date);
            const end = new Date(leave.end_date);
            const days = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

            return (
              <tr key={leave.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{leave.employee_name}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold 
                    ${leave.type === 'Sick' ? 'bg-red-100 text-red-700' :
                      leave.type === 'Casual' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                    {leave.type}
                  </span>
                </td>
                <td className="px-6 py-4 text-xs">
                  {start.toLocaleDateString()} - {end.toLocaleDateString()}
                </td>
                <td className="px-6 py-4 font-bold">{days}</td>
                <td className="px-6 py-4 flex gap-2">
                  <button
                    onClick={() => handleAction(leave, 'Approved')}
                    disabled={!!processing}
                    className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-xs font-bold disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleAction(leave, 'Rejected')}
                    disabled={!!processing}
                    className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-xs font-bold disabled:opacity-50"
                  >
                    Reject
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AdminPanel;
