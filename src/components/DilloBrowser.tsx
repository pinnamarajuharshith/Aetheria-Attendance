import React, { useState } from 'react';
import { SearchIcon, CloseIcon } from './Icons';

const DilloBrowser: React.FC = () => {
    const [url, setUrl] = useState('https://gemini.google.com/app');
    const [isLoading, setIsLoading] = useState(true);

    const handleNavigate = () => {
        setIsLoading(true);
        let validUrl = url;
        if (!validUrl.startsWith('http://') && !validUrl.startsWith('https://')) {
            validUrl = 'https://' + validUrl;
            setUrl(validUrl); // Update input to reflect change
        }

        // Reset iframe source to trigger reload
        const frame = document.getElementById('dillo-frame') as HTMLIFrameElement;
        if (frame) frame.src = validUrl;
    };

    const openExternal = () => {
        // Plan B: Popup Mode
        window.open(url, 'DilloPopup', 'toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes,width=1200,height=800,top=100,left=100');
    };

    return (
        <div className="flex flex-col h-full bg-gray-50 font-sans">
            {/* Browser Toolbar */}
            <div className="bg-gray-900 text-white p-3 flex items-center gap-3 shadow-lg z-20">
                <div className="flex gap-2 px-2">
                    <div className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 transition-colors"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 transition-colors"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 transition-colors"></div>
                </div>

                {/* Navigation Controls */}
                <div className="flex gap-2 text-gray-400 mx-2">
                    <button className="hover:text-white p-1 rounded hover:bg-gray-700 transition-all">←</button>
                    <button className="hover:text-white p-1 rounded hover:bg-gray-700 transition-all">→</button>
                    <button onClick={handleNavigate} className="hover:text-white p-1 rounded hover:bg-gray-700 transition-all" title="Reload">↻</button>
                </div>

                {/* Address Bar */}
                <div className="flex-1 bg-gray-800 rounded-full flex items-center px-4 py-2 gap-3 border border-gray-700 focus-within:border-brand-primary transition-all shadow-inner">
                    <span className="text-green-400 text-xs">🔒</span>
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleNavigate()}
                        className="bg-transparent border-none outline-none text-gray-200 w-full placeholder-gray-500 text-sm font-medium"
                        placeholder="Enter URL..."
                    />
                </div>

                {/* Plan B Trigger */}
                <button
                    onClick={openExternal}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-semibold transition-all shadow-md flex items-center gap-2"
                    title="Open in Popup Window"
                >
                    <span>Open Popup</span>
                    <span className="text-blue-200">↗</span>
                </button>
            </div>

            {/* Config / Info Banner (Plan A) */}
            <div className="bg-blue-50 border-b border-blue-100 px-4 py-2 flex items-center justify-between text-xs text-blue-800">
                <div className="flex items-center gap-2">
                    <span className="font-bold bg-blue-200 px-1.5 py-0.5 rounded text-blue-900">SETUP REQUIRED</span>
                    <span>To view Google/Gemini inside this frame, install the <strong>"Ignore X-Frame-Options"</strong> browser extension.</span>
                </div>
                <a href="https://chromewebstore.google.com/search/ignore%20x-frame" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-900">Get Extension</a>
            </div>

            {/* Browser Content */}
            <div className="flex-1 relative bg-white overflow-hidden">
                {/* Background (visible while loading or if blocked) */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-0">
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-48 mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-32"></div>
                        <p className="mt-4 text-gray-400 text-sm">Waiting for content...</p>
                    </div>
                </div>

                {/* Iframe */}
                <iframe
                    id="dillo-frame"
                    src={url}
                    className="absolute inset-0 w-full h-full z-10 bg-transparent"
                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-presentation"
                    onLoad={() => setIsLoading(false)}
                    onError={() => setIsLoading(false)}
                />
            </div>
        </div>
    );
};

export default DilloBrowser;
