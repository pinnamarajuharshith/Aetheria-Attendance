import React, { useState, useEffect } from 'react';

interface OfflineFallbackProps {
    onRetry?: () => void;
}

const OfflineFallback: React.FC<OfflineFallbackProps> = ({ onRetry }) => {
    const [isOffline, setIsOffline] = useState(!navigator.onLine);

    useEffect(() => {
        const handleOffline = () => setIsOffline(true);
        const handleOnline = () => setIsOffline(false);

        window.addEventListener('offline', handleOffline);
        window.addEventListener('online', handleOnline);

        return () => {
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('online', handleOnline);
        };
    }, []);

    if (!isOffline) return null;

    return (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[9999] bg-orange-100 border border-orange-300 text-orange-800 px-6 py-3 rounded-full shadow-lg flex items-center gap-3 animate-fade-in pointer-events-none">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.163a1.5 1.5 0 112.121 2.121 1.5 1.5 0 01-2.121-2.121z" />
            </svg>
            <span className="font-medium">You are currently offline. Check-ins will sync when reconnected.</span>
        </div>
    );
};

export default OfflineFallback;
