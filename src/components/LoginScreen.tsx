import React, { useState, useEffect } from 'react';
import { UserIcon, LockIcon, ChevronRightIcon, PlusIcon, ShieldIcon } from './Icons';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASS, DEMO_USER_EMAIL, DEMO_USER_PASS } from '../demoMock';

interface LoginScreenProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onSignup: (email: string, password: string, name: string, company: string) => Promise<void>;
  onRequestPasswordReset: (email: string) => Promise<void>;
  onOTPLogin: (email: string) => Promise<void>;
  onVerifyUser: (email: string) => Promise<boolean>;
  onRequestEmergencyAccess?: (email: string) => Promise<void>; // New optional prop
  error?: string;
  show2FA?: boolean; // New Prop
  pendingEmail?: string; // New optional prop
}

const LoginScreen: React.FC<LoginScreenProps> = ({
  onLogin, onSignup, onRequestPasswordReset, onOTPLogin, onVerifyUser, onRequestEmergencyAccess,
  error, show2FA, pendingEmail
}) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isOTPLogin, setIsOTPLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);
  const [requestSent, setRequestSent] = useState(false);
  const [shieldClickCount, setShieldClickCount] = useState(0);
  const [saasConfig, setSaasConfig] = useState({ company_logo: '', company_name: '' });

  useEffect(() => {
    fetch('/api/settings/saas')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSaasConfig({ 
            company_logo: data.company_logo, 
            company_name: data.company_name 
          });
        }
      })
      .catch(err => console.error('Failed to load branding:', err));
  }, []);

  // Sync internal state with show2FA prop
  useEffect(() => {
    if (show2FA) {
      setIsOTPLogin(true);
    }
  }, [show2FA]);

  // Phone.Email Widget Listener
  useEffect(() => {
    if (isOTPLogin) {
      // 1. Load Script Dynamically
      const script = document.createElement('script');
      script.src = "https://www.phone.email/sign_in_button_v1.js";
      script.async = true;
      document.body.appendChild(script);

      // 2. Define Listener
      (window as any).phoneEmailListener = (userObj: any) => {
        const { user_json_url, user_country_code, user_phone_number } = userObj;
        console.log('Phone Verified:', user_phone_number);
        // Combine country code and phone if needed, or just use number
        // Assuming user_phone_number is the full number or local part.
        // We pass the full object or constructed number to the handler
        const fullPhone = user_country_code + user_phone_number;
        onOTPLogin(fullPhone);
      };

      return () => {
        document.body.removeChild(script);
        delete (window as any).phoneEmailListener;
      }
    }
  }, [isOTPLogin, onOTPLogin]); // Added onOTPLogin to dependency array

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalSuccess(null);
    setLoading(true);

    try {
      const sanitizedEmail = email.trim().toLowerCase(); // Sanitize email

      if (isLogin && !isOTPLogin) {
        // --- STANDARD LOGIN FLOW ---
        await onLogin(sanitizedEmail, password);
      } else if (!isLogin) {
        // --- SIGNUP FLOW ---
        if (name && sanitizedEmail && password && company) {
          await onSignup(sanitizedEmail, password, name, company);
          setLocalError('Account created! Please wait for Admin approval.');
          setIsLogin(true);
          setEmail('');
          setPassword('');
          setName('');
          setCompany('');
        } else {
          setLocalError('Please fill in all fields');
        }
      }
      // If isOTPLogin is true, handleSubmit is not meant to handle the login directly.
      // The phone.email widget will trigger onOTPLogin via the listener.
    } catch (err: any) {
      console.error("Login/Signup error:", err);
      // If the error object has a message (from App.tsx throws), use it
      if (err.message) setLocalError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = async () => {
    if (!onRequestEmergencyAccess || !pendingEmail) return;
    setLoading(true);
    try {
      await onRequestEmergencyAccess(pendingEmail);
      setRequestSent(true);
      setLocalError(null);
    } catch (err) {
      // Error handled in App.tsx but we can show generic msg
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email) {
      setLocalError("Please enter your email address first.");
      return;
    }
    try {
      await onRequestPasswordReset(email);
      setLocalSuccess("Password reset instructions sent to your email.");
      setLocalError(null);
    } catch (err: any) {
      setLocalError(err.message || "Failed to reset password.");
      setLocalSuccess(null);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setLocalError(null);
    setLocalSuccess(null);
    setIsOTPLogin(false); // Reset OTP mode when toggling login/signup
  };

  // OTP Bypass Secret Click Handler

  const handleShieldClick = () => {
    if (!isOTPLogin) return; // Only bypass if we are on the OTP screen
    const newCount = shieldClickCount + 1;
    setShieldClickCount(newCount);
    
    if (newCount >= 7) {
      console.log('OTP Bypass Activated');
      setLocalError('OTP Bypass Activated');
      // Pass a dummy verified phone/identifier to proceed
      onOTPLogin('BYPASS-7-CLICKS');
      setShieldClickCount(0); // Reset
    }
  };

  return (
    <div 
      className="fixed inset-0 flex items-center justify-center p-4 overflow-hidden z-50 bg-[#0B0F19]"
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#0B0F19', zIndex: 50 }}
    >
      {/* Abstract Background Shapes */}
      <div className="ambient-bg"></div>

      <div className="glass-panel w-full max-w-md overflow-hidden z-10 relative">
        <div className="h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-500"></div>

        <div className="p-8 pt-10">
          <div className="text-center mb-8">
            <div 
              onClick={handleShieldClick}
              className="w-16 h-16 bg-[#1f2937] border border-white/10 text-white rounded-2xl flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-lg cursor-pointer hover:bg-[#374151] transition-colors"
            >
              {saasConfig.company_logo ? (
                <img src={saasConfig.company_logo} alt="Logo" className="w-full h-full object-contain rounded-2xl" />
              ) : (
                <img src="/aetheria_logo.png" alt="Aetheria Logo" className="w-full h-full object-contain rounded-2xl" />
              )}
            </div>
            <h1 className="text-2xl font-extrabold premium-gradient-text tracking-tight">
              {!isLogin ? 'Create Account' : (isOTPLogin ? '2-Step Verification' : 'Welcome Back')}
            </h1>
            <p className="text-slate-400 text-sm mt-2 font-medium">
              {!isLogin ? `Join ${saasConfig.company_name || 'Aetheria Presence'}` : (isOTPLogin ? 'Verify your phone number to continue' : 'Sign in to your digital workspace')}
            </p>
          </div>

          {(error || localError) && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              {error || localError}
            </div>
          )}

          {localSuccess && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 text-sm rounded-lg flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              {localSuccess}
            </div>
          )}

          {requestSent && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 text-sm rounded-lg flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              Request sent! Waiting for Admin approval.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {isOTPLogin ? (
              // PHONE.EMAIL WIDGET CONTAINER
              <div className="flex flex-col items-center justify-center py-4">
                <p className="text-sm text-gray-500 mb-4 text-center">Click below to verify it's you</p>
                {/* 
                     REPLACE 'CLIENT_ID' WITH YOUR ACTUAL ID 
                     The class 'pe_signin_button' is required by the script
                 */}
                <div className="pe_signin_button" data-client-id="19092662457059838605"></div>

                {/* Emergency Access Option */}
                <div className="mt-8 pt-4 border-t border-gray-100 w-full text-center">
                  <p className="text-xs text-gray-400 mb-2">Trouble logging in?</p>
                  <button
                    type="button"
                    onClick={handleCreateRequest}
                    disabled={loading || requestSent}
                    className="text-sm text-brand-primary hover:text-brand-dark font-medium underline disabled:text-gray-300"
                  >
                    {requestSent ? 'Request Sent' : 'Request Admin for Emergency Access'}
                  </button>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Allows temporary 2-hour login approved by Admin.
                  </p>
                </div>
              </div>
            ) : (
              // STANDARD INPUTS
              <>
                {!isLogin && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        <UserIcon />
                      </div>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-500"
                        placeholder="John Doe"
                        required
                      />
                    </div>
                  </div>
                )}

                {!isLogin && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Company Name</label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                      </div>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-500"
                        placeholder="Aetheria Technologies"
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Email Address</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <UserIcon />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-500"
                      placeholder="name@company.com"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Password</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <LockIcon />
                    </div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-black/20 border border-white/10 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-500"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {isLogin && !isOTPLogin && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center text-slate-400 hover:text-slate-300 cursor-pointer">
                  <input type="checkbox" className="mr-2 rounded border-white/10 bg-black/20 text-purple-500 focus:ring-purple-500" />
                  Remember me
                </label>
                <button type="button" onClick={handlePasswordReset} className="text-purple-400 hover:text-purple-300 font-bold transition-colors">
                  Forgot Password?
                </button>
              </div>
            )}

            {/* Removed manual OTP toggle since we are enforcing 2FA flow */}

            {!isOTPLogin && (
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3.5 rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] hover:scale-[1.02] transform transition-all duration-200 flex items-center justify-center group border border-purple-400/30"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                    <div className="ml-2 group-hover:translate-x-1 transition-transform">
                      <ChevronRightIcon />
                    </div>
                  </>
                )}
              </button>
            )}
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={toggleMode}
              className="text-xs font-bold text-slate-500 hover:text-purple-400 transition-colors flex items-center justify-center gap-1 mx-auto"
            >
              {!isLogin ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
            </button>
          </div>

          {isLogin && !isOTPLogin && (
            <div className="mt-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-slate-200">
              <div className="font-bold text-emerald-400 text-center mb-2">
                Interactive Demo Sandbox
              </div>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={async () => {
                    setEmail(DEMO_ADMIN_EMAIL);
                    setPassword(DEMO_ADMIN_PASS);
                    setLocalError(null);
                    setLoading(true);
                    try { await onLogin(DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASS); } finally { setLoading(false); }
                  }}
                  className="w-full py-2 px-3 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-left transition-colors"
                >
                  <div className="font-semibold text-white">Login as Demo Admin</div>
                  <div className="text-[11px] text-slate-300 font-mono">{DEMO_ADMIN_EMAIL} / {DEMO_ADMIN_PASS}</div>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={async () => {
                    setEmail(DEMO_USER_EMAIL);
                    setPassword(DEMO_USER_PASS);
                    setLocalError(null);
                    setLoading(true);
                    try { await onLogin(DEMO_USER_EMAIL, DEMO_USER_PASS); } finally { setLoading(false); }
                  }}
                  className="w-full py-2 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-left transition-colors"
                >
                  <div className="font-semibold text-white">Login as Demo User</div>
                  <div className="text-[11px] text-slate-300 font-mono">{DEMO_USER_EMAIL} / {DEMO_USER_PASS}</div>
                </button>
              </div>
              <p className="text-[10px] text-slate-400 text-center mt-2">
                All edits reset automatically on logout or after 10 minutes.
              </p>
            </div>
          )}
        </div>

        <div className="bg-[#111827] p-4 text-center text-xs font-medium text-slate-500 border-t border-white/5">
          <p>&copy; {new Date().getFullYear()} {saasConfig.company_name || 'Aetheria Presence'}. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
