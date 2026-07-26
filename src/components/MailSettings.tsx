import React, { useState } from 'react';

const MailSettings: React.FC = () => {
    const [mailProvider, setMailProvider] = useState('SMTP');
    const [config, setConfig] = useState({ host: '', port: '', user: '', pass: '' });

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 max-w-2xl mx-auto mt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Mail Server Settings</h2>
            <div className="flex gap-4 mb-6">
                <button onClick={() => setMailProvider('SMTP')} className={`px-4 py-2 rounded-lg font-medium ${mailProvider === 'SMTP' ? 'bg-[#004F8F] text-white' : 'bg-gray-100 text-gray-700'}`}>Custom SMTP</button>
                <button onClick={() => setMailProvider('Gmail')} className={`px-4 py-2 rounded-lg font-medium ${mailProvider === 'Gmail' ? 'bg-[#004F8F] text-white' : 'bg-gray-100 text-gray-700'}`}>Gmail OAuth</button>
                <button onClick={() => setMailProvider('Microsoft')} className={`px-4 py-2 rounded-lg font-medium ${mailProvider === 'Microsoft' ? 'bg-[#004F8F] text-white' : 'bg-gray-100 text-gray-700'}`}>Microsoft 365</button>
            </div>

            <div className="space-y-4">
                {mailProvider === 'SMTP' && (
                    <>
                        <input type="text" placeholder="SMTP Host (e.g., smtp.mailgun.org)" value={config.host} onChange={e => setConfig({...config, host: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none" />
                        <input type="text" placeholder="SMTP Port (e.g., 587)" value={config.port} onChange={e => setConfig({...config, port: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none" />
                    </>
                )}
                <input type="text" placeholder="Username / Email Address" value={config.user} onChange={e => setConfig({...config, user: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none" />
                <input type="password" placeholder="Password / App Password / Client Secret" value={config.pass} onChange={e => setConfig({...config, pass: e.target.value})} className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none" />
                
                <button onClick={() => alert('Mail settings saved successfully!')} className="w-full bg-[#004F8F] hover:bg-blue-800 text-white p-3 rounded-lg font-bold shadow-md transition-colors mt-4">Save Configuration</button>
            </div>
        </div>
    );
};

export default MailSettings;
