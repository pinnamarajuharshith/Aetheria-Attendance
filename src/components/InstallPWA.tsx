import React, { useEffect, useState } from 'react';

const InstallPWA: React.FC = () => {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handler = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setIsVisible(true);
        };

        window.addEventListener('beforeinstallprompt', handler);

        return () => {
            window.removeEventListener('beforeinstallprompt', handler);
        };
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            setDeferredPrompt(null);
            setIsVisible(false);
        }
    };

    if (!isVisible) {
        return (
            <button
                onClick={() => alert('To install:\n1. Tap browser menu (⋮)\n2. Select "Install App" or "Add to Home Screen"')}
                className="fixed bottom-20 right-4 z-50 bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg text-sm font-bold hover:bg-blue-700 flex items-center gap-2"
                style={{ zIndex: 9999 }}
            >
                <span className="text-lg">ℹ️</span> How to Install
            </button>
        );
    }

    return (
        <button
            onClick={handleInstall}
            className="fixed bottom-20 right-4 z-50 bg-[#005AAC] text-white px-6 py-3 rounded-full shadow-2xl font-bold flex items-center gap-2 animate-bounce"
            style={{ zIndex: 9999 }}
        >
            <span className="text-xl">⬇️</span> Install App
        </button>
    );
};

export default InstallPWA;
