import React, { useState } from 'react';
import { LogIn, Server, Database, Globe, ArrowRight, ShieldCheck, Mail } from 'lucide-react';

const SetupGateway: React.FC = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    licenseKey: '',
    targetUrl: '',
    domain: '',
    dbPassword: ''
  });
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');
  const [setupComplete, setSetupComplete] = useState(false);

  // Expose electronAPI if we are running in Electron
  const electron = (window as any).electronAPI;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setError('');

    if (electron) {
      const response = await electron.verifyLicense(formData);
      if (response.success) {
        setSetupComplete(true);
      } else {
        setError(response.error || 'License verification failed.');
      }
    } else {
      // Fallback for browser testing
      setTimeout(() => setSetupComplete(true), 1500);
    }
    setIsVerifying(false);
  };

  const handleLaunch = () => {
    if (electron) {
      electron.launchDashboard();
    } else {
      window.location.hash = ''; // Back to dashboard
    }
  };

  const windowControl = (action: string) => {
    if (electron) electron.windowControl(action);
  };

  if (setupComplete) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col relative" style={{ WebkitAppRegion: 'drag' } as any}>
        {/* Titlebar */}
        <div className="h-8 flex justify-end items-center px-2 z-50 absolute top-0 w-full" style={{ WebkitAppRegion: 'no-drag' } as any}>
          <button onClick={() => windowControl('close')} className="text-gray-400 hover:text-white p-1">✕</button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-8 z-10" style={{ WebkitAppRegion: 'no-drag' } as any}>
          <div className="bg-slate-800/50 backdrop-blur-md p-8 rounded-2xl border border-slate-700 w-full max-w-lg text-center shadow-2xl">
            <ShieldCheck className="w-20 h-20 text-emerald-400 mx-auto mb-6" />
            <h1 className="text-3xl font-bold mb-4">Setup Complete</h1>
            <p className="text-slate-300 mb-8 leading-relaxed">
              The Aetheria ecosystem has been successfully provisioned. PostgreSQL and AI subsystems are spinning up in the background.
            </p>
            <div className="bg-slate-900/50 rounded-xl p-4 mb-8 border border-emerald-900/50">
              <p className="text-sm text-slate-400 mb-2">Next Steps:</p>
              <p className="text-md text-emerald-100">
                Please contact our Systems Architect to receive your customized AI model weights.
              </p>
              <a 
                href="mailto:harshith.varma@aetheriatechnologies.com?subject=Model Weights Request"
                className="inline-flex items-center gap-2 mt-4 text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
              >
                <Mail className="w-5 h-5" />
                Contact Harshith Varma
              </a>
            </div>
            <button
              onClick={handleLaunch}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-lg font-semibold transition-all transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
            >
              Acknowledge & Launch <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col relative" style={{ WebkitAppRegion: 'drag' } as any}>
      {/* Custom Titlebar */}
      <div className="h-8 flex justify-end items-center px-2 z-50 absolute top-0 w-full" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button onClick={() => windowControl('minimize')} className="text-gray-400 hover:text-white px-3 py-1">−</button>
        <button onClick={() => windowControl('maximize')} className="text-gray-400 hover:text-white px-3 py-1">□</button>
        <button onClick={() => windowControl('close')} className="text-gray-400 hover:red-500 px-3 py-1">✕</button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 z-10" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <div className="bg-slate-800/60 backdrop-blur-xl p-10 rounded-3xl border border-slate-700/50 w-full max-w-xl shadow-2xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Aetheria</h1>
            <p className="text-slate-400 mt-2">Enterprise Initialization Gateway</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">License Key</label>
                <div className="relative">
                  <LogIn className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                  <input
                    type="password"
                    name="licenseKey"
                    value={formData.licenseKey}
                    onChange={handleInputChange}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="AETH-XXXX-XXXX"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Target Environment URL</label>
                <div className="relative">
                  <Server className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                  <input
                    type="url"
                    name="targetUrl"
                    value={formData.targetUrl}
                    onChange={handleInputChange}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                    placeholder="https://server.internal"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Company Domain</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                    <input
                      type="text"
                      name="domain"
                      value={formData.domain}
                      onChange={handleInputChange}
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      placeholder="acme.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Database Password</label>
                  <div className="relative">
                    <Database className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                    <input
                      type="password"
                      name="dbPassword"
                      value={formData.dbPassword}
                      onChange={handleInputChange}
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      placeholder="Superuser Password"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-900/30 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white py-3 rounded-lg font-semibold transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4 shadow-lg shadow-blue-900/20"
            >
              {isVerifying ? (
                <>Verifying Initialization...</>
              ) : (
                <>Provision Ecosystem <ArrowRight className="w-5 h-5" /></>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SetupGateway;
