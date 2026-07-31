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
        <div className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center p-6 text-center animate-fade-in">
            <div className="bg-blue-50 p-6 rounded-full mb-6 animate-pulse">
                <svg className="w-16 h-16 text-[#004F8F]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.163a1.5 1.5 0 112.121 2.121 1.5 1.5 0 01-2.121-2.121z" />
                </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">You are offline</h1>
            <p className="text-gray-500 mb-8 max-w-md">
                It seems you've lost your internet connection. Aetheria requires an active connection to sync data. We'll automatically reconnect you when your network returns.
            </p>
            <button 
                onClick={onRetry || (() => window.location.reload())}
                className="bg-[#004F8F] hover:bg-[#003B6B] text-white px-8 py-3 rounded-xl font-medium transition-colors shadow-sm"
            >
                Try Reconnecting
            </button>
        </div>
    );
};

export default OfflineFallback;
