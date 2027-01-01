import React, { useState, useEffect } from 'react';
import { Settings, Server, Mail, Save, AlertCircle } from 'lucide-react';

interface SystemSettingsProps {
  onBack: () => void;
}

export const SystemSettings: React.FC<SystemSettingsProps> = ({ onBack }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [settings, setSettings] = useState({
    saas_gateway_url: '',
    smtp_provider: 'local',
    smtp_host: '',
    smtp_port: '',
    smtp_user: '',
    smtp_pass: '',
    company_holidays: '[]'
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings/saas_full');
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error('Failed to fetch settings:', err);
      setError('Could not load system settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');

    try {
      const res = await fetch('/api/settings/saas_full', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (data.success) {
        setMessage('Settings saved successfully!');
      } else {
        setError('Failed to save settings.');
      }
    } catch (err) {
      setError('An error occurred while saving.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading settings...</div>;
  }

  return (
    <div className="bg-slate-900 rounded-lg p-6 shadow-xl border border-slate-700/50 max-w-4xl mx-auto mt-6">
      <div className="flex items-center gap-3 mb-6">
        <Settings className="w-8 h-8 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">System Configuration</h2>
      </div>

      {message && (
        <div className="mb-6 p-4 rounded-lg bg-green-500/20 border border-green-500/50 text-green-200">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-500/20 border border-red-500/50 text-red-200 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        
        {/* SaaS Gateway Settings */}
        <section className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <div className="flex items-center gap-2 mb-4">
            <Server className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-semibold text-white">SaaS Gateway</h3>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Gateway URL / Target IP</label>
              <input
                type="text"
                value={settings.saas_gateway_url}
                onChange={e => setSettings({...settings, saas_gateway_url: e.target.value})}
                placeholder="e.g., https://saas.example.com"
                className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">This is where the "Login to SaaS" button on the dashboard will redirect employees.</p>
            </div>
          </div>
        </section>

        {/* SMTP Configuration */}
        <section className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <div className="flex items-center gap-2 mb-4">
            <Mail className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-semibold text-white">SMTP Email Server</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Provider</label>
              <select
                value={settings.smtp_provider}
                onChange={e => setSettings({...settings, smtp_provider: e.target.value})}
                className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="local">Local Testing (Mock)</option>
                <option value="custom">Custom SMTP</option>
                <option value="gmail">Gmail</option>
                <option value="microsoft">Microsoft / Office 365</option>
              </select>
            </div>
            
            {settings.smtp_provider !== 'local' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">SMTP Host</label>
                  <input
                    type="text"
                    value={settings.smtp_host}
                    onChange={e => setSettings({...settings, smtp_host: e.target.value})}
                    placeholder="smtp.example.com"
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">SMTP Port</label>
                  <input
                    type="text"
                    value={settings.smtp_port}
                    onChange={e => setSettings({...settings, smtp_port: e.target.value})}
                    placeholder="587"
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Username / Email</label>
                  <input
                    type="text"
                    value={settings.smtp_user}
                    onChange={e => setSettings({...settings, smtp_user: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Password / App Password</label>
                  <input
                    type="password"
                    value={settings.smtp_pass}
                    onChange={e => setSettings({...settings, smtp_pass: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </>
            )}
          </div>
        </section>

        <section className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="text-lg font-semibold text-white">Company Holidays</h3>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Holiday Dates (JSON Array)</label>
              <input
                type="text"
                value={settings.company_holidays || '[]'}
                onChange={e => setSettings({...settings, company_holidays: e.target.value})}
                placeholder='e.g. ["2026-12-25", "2026-01-01"]'
                className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">Enter dates in YYYY-MM-DD format as a valid JSON array.</p>
            </div>
          </div>
        </section>

        <div className="flex justify-end pt-4 border-t border-slate-700">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </div>
  );
};

