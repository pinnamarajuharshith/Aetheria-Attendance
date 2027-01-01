import React, { useState, useEffect } from 'react';

const NotFound404: React.FC = () => {
  const [branding, setBranding] = useState({ company_name: '', company_logo: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/settings/saas_full')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.settings) {
          setBranding({
            company_name: data.settings.company_name || '',
            company_logo: data.settings.company_logo || ''
          });
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="ambient-bg" style={{
         position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
         background: 'radial-gradient(circle at top right, rgba(30,58,138,0.2), transparent 40%), radial-gradient(circle at bottom left, rgba(88,28,135,0.2), transparent 40%)',
         zIndex: 0
      }}></div>
      
      <div className="bg-white/10 backdrop-blur-3xl rounded-3xl shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] max-w-lg w-full overflow-hidden z-10 border border-white/10 text-center p-12 transform transition-all duration-700 hover:scale-[1.02]">
        
        {loading ? (
          <div className="animate-pulse flex flex-col items-center">
             <div className="w-20 h-20 bg-white/5 rounded-full mb-6"></div>
             <div className="h-6 w-32 bg-white/5 rounded mb-2"></div>
          </div>
        ) : (
          <>
            {branding.company_logo ? (
              <img src={branding.company_logo} alt="Company Logo" className="w-auto h-24 mx-auto mb-6 object-contain drop-shadow-2xl" />
            ) : (
              <div className="w-24 h-24 bg-gradient-to-tr from-rose-500 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-rose-500/20">
                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
              </div>
            )}
            
            <h3 className="text-sm tracking-[0.3em] text-white/50 uppercase font-semibold mb-2">
              {branding.company_name || 'System Portal'}
            </h3>
          </>
        )}

        <h1 className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40 mb-2">404</h1>
        <h2 className="text-2xl font-bold text-white mb-4">Destination Unknown</h2>
        <p className="text-white/60 mb-10 font-medium leading-relaxed max-w-xs mx-auto">
          The requested trajectory is invalid. Please recalibrate your navigation coordinates.
        </p>
        
        <button 
          onClick={() => window.location.href = '/'}
          className="group w-full relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-300 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 focus:outline-none overflow-hidden"
        >
          <span className="absolute inset-0 w-full h-full -mt-1 rounded-lg opacity-30 bg-gradient-to-b from-transparent via-transparent to-black"></span>
          <span className="relative flex items-center gap-2">
            <svg className="w-5 h-5 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Return to Dashboard
          </span>
        </button>
      </div>
    </div>
  );
};

export default NotFound404;
