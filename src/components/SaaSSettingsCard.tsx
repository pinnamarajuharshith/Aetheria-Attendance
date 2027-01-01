import React, { useState, useEffect } from 'react';

const SaaSSettingsCard = ({ onNotify }: { onNotify: (msg: string, type: 'success' | 'error') => void }) => {
  const [config, setConfig] = useState({
    saas_gateway_url: '',
    smtp_provider: 'local',
    smtp_host: '',
    smtp_port: '',
    smtp_user: '',
    smtp_pass: '',
    report_frequency: 'Monthly',
    company_name: '',
    company_logo: ''
  });
  const [loading, setLoading] = useState(false);
  const [sendingReport, setSendingReport] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings/saas_full');
      const data = await res.json();
      if (data.success) {
        setConfig(data.settings);
      }
    } catch (err) {
      console.error('Failed to load SaaS settings', err);
    }
  };


  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/settings/saas_full', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      const data = await res.json();
      if (data.success) {
        onNotify('SaaS & SMTP settings saved successfully', 'success');
      } else {
        onNotify('Failed to save settings', 'error');
      }
    } catch (err) {
      console.error(err);
      onNotify('Error saving settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendReportNow = async () => {
    setSendingReport(true);
    try {
      const res = await fetch('/api/reports/send-now', {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success) {
        onNotify('Reports dispatched successfully', 'success');
      } else {
        onNotify('Failed to dispatch reports: ' + data.error, 'error');
      }
    } catch (err) {
      console.error(err);
      onNotify('Error sending reports', 'error');
    } finally {
      setSendingReport(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        onNotify('Logo must be smaller than 1MB', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig({ ...config, company_logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 col-span-1 md:col-span-2">
      <h3 className="font-bold text-gray-800 mb-4 text-lg flex items-center gap-2">
        <span>☁️</span> SaaS & AI Automation Settings
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Company Branding */}
        <div className="space-y-4 md:col-span-2">
          <h4 className="font-semibold text-gray-700 border-b pb-2">Company Branding</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Company Name</label>
              <input
                type="text"
                placeholder="e.g. Aetheria"
                className="w-full text-sm p-2 border rounded mt-1 bg-gray-50 focus:bg-white transition-colors"
                value={config.company_name}
                onChange={(e) => setConfig({ ...config, company_name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase">Company Logo (Max 1MB)</label>
              <div className="flex items-center gap-4 mt-1">
                {config.company_logo && (
                  <img src={config.company_logo} alt="Logo Preview" className="h-10 w-auto object-contain bg-gray-100 rounded p-1 border" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SaaS Gateway */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-700 border-b pb-2">Platform Bridge</h4>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">SaaS Gateway URL</label>
            <input
              type="url"
              placeholder="https://your-saas-platform.com"
              className="w-full text-sm p-2 border rounded mt-1 bg-gray-50 focus:bg-white transition-colors"
              value={config.saas_gateway_url}
              onChange={(e) => setConfig({ ...config, saas_gateway_url: e.target.value })}
            />
            <p className="text-[10px] text-gray-400 mt-1">This URL is used by the 'Login to SaaS' button for dual-licensed clients.</p>
          </div>
        </div>

        {/* SMTP Config */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-700 border-b pb-2">Multi-Provider SMTP (Payroll & Alerts)</h4>
          
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">Automated Report Frequency</label>
            <select
              className="w-full text-sm p-2 border rounded mt-1 bg-gray-50"
              value={config.report_frequency}
              onChange={(e) => setConfig({ ...config, report_frequency: e.target.value })}
            >
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly (Fridays)</option>
              <option value="Bi-Weekly">Bi-Weekly (15th and Last Day)</option>
              <option value="Monthly">Monthly (Last Day)</option>
            </select>
          </div>

        </div>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row justify-between items-center border-t pt-4 gap-4">
        <div className="flex gap-2">

          <button
            onClick={handleSendReportNow}
            disabled={sendingReport}
            className="px-4 py-2 bg-purple-600 text-white font-bold rounded hover:bg-purple-700 disabled:opacity-50 transition-colors text-sm"
          >
            {sendingReport ? 'Sending...' : 'Send Report Now'}
          </button>
        </div>
        
        <button
          onClick={handleSave}
          disabled={loading}
          className="px-6 py-2 bg-[#004F8F] text-white font-bold rounded hover:bg-blue-800 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
};

export default SaaSSettingsCard;
