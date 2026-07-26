import React, { useState, useEffect } from 'react';
import { MonitorIcon, LockIcon, SaveIcon, RefreshIcon } from './Icons';

interface ConnectionSettings {
    useDirectUrl: boolean;
    directUrl: string;
    // Legacy fields
    host: string;
    port: string;
    path: string;
}

const DEFAULT_SETTINGS: ConnectionSettings = {
    useDirectUrl: true,
    directUrl: 'https://pinnamarajuharshith-ubuntu-sagittal-infra.hf.space/employee/websockify',
    host: 'linuxzoo.net',
    port: '443',
    path: '/ws/r41P5c2S91mWnFjnKb7KOxudoh75XZs7/VNC_DIRECT'
};
interface VirtualMachineProps {
    currentUser?: any;
}

const VirtualMachine: React.FC<VirtualMachineProps> = ({ currentUser }) => {
    const [settings, setSettings] = useState<ConnectionSettings>(DEFAULT_SETTINGS);
    const [showSettings, setShowSettings] = useState(false);
    const [url, setUrl] = useState('');
    const [tempSettings, setTempSettings] = useState<ConnectionSettings>(DEFAULT_SETTINGS);

    useEffect(() => {
        if (settings.useDirectUrl) {
            // Build dynamic URL based on company if available
            const companyPart = currentUser?.company ? currentUser.company.toLowerCase().replace(/[^a-z0-9]/g, '') : 'default';
            const dynamicUrl = `https://${companyPart}.aetheriatechnologies.com`;
            setUrl(dynamicUrl);
        } else {
            // Legacy construction logic
            const fullUrl = `https://${settings.host}/jslib/novnc/noVNC-1.5.0/vnc.html?host=${settings.host}&port=${settings.port}&autoconnect=true&path=${settings.path.startsWith('/') ? settings.path.substring(1) : settings.path}`;
            setUrl(fullUrl);
        }
    }, [settings]);

    const handleSave = () => {
        setSettings(tempSettings);
        setShowSettings(false);
    };

    const handleReset = () => {
        setTempSettings(DEFAULT_SETTINGS);
        setSettings(DEFAULT_SETTINGS);
    };

    return (
        <div className="flex flex-col h-full bg-gray-100 dark:bg-gray-900">
            {/* Header / Toolbar */}
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                        <MonitorIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Virtual Machine</h1>
                        <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            {settings.useDirectUrl ? 'Direct Connection' : `Connected to ${settings.host}`}
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => setShowSettings(!showSettings)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors text-gray-700 dark:text-gray-200"
                >
                    <LockIcon className="w-4 h-4" />
                    Connection Settings
                </button>
            </div>

            {/* Settings Panel*/}
            {showSettings && (
                <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 animate-slide-down shadow-inner">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Connection Configuration</h3>

                    {/* Mode Toggle */}
                    <div className="flex items-center gap-4 mb-4 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                checked={tempSettings.useDirectUrl}
                                onChange={() => setTempSettings({ ...tempSettings, useDirectUrl: true })}
                                className="text-blue-600"
                            />
                            <span className="text-sm font-medium">Direct URL (Recommended)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                checked={!tempSettings.useDirectUrl}
                                onChange={() => setTempSettings({ ...tempSettings, useDirectUrl: false })}
                                className="text-blue-600"
                            />
                            <span className="text-sm font-medium">Manual Host/Port</span>
                        </label>
                    </div>

                    {tempSettings.useDirectUrl ? (
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Generated Server URL</label>
                            <input
                                type="text"
                                value={url}
                                readOnly
                                className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 text-sm font-mono outline-none text-gray-600"
                            />
                            <p className="text-xs text-gray-400 mt-1">This URL is dynamically generated based on your company name ({currentUser?.company || 'None'}).</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Host</label>
                                <input
                                    type="text"
                                    value={tempSettings.host}
                                    onChange={(e) => setTempSettings({ ...tempSettings, host: e.target.value })}
                                    className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    placeholder="e.g. linuxzoo.net"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Port</label>
                                <input
                                    type="text"
                                    value={tempSettings.port}
                                    onChange={(e) => setTempSettings({ ...tempSettings, port: e.target.value })}
                                    className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    placeholder="443"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-gray-500 mb-1">WS Path</label>
                                <input
                                    type="text"
                                    value={tempSettings.path}
                                    onChange={(e) => setTempSettings({ ...tempSettings, path: e.target.value })}
                                    className="w-full p-2 rounded-md border border-gray-300 dark:border-gray-600 dark:bg-gray-700 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    placeholder="/ws/..."
                                />
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 mt-4">
                        <button
                            onClick={handleReset}
                            className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                            <RefreshIcon className="w-4 h-4" /> Reset Default
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors shadow-sm"
                        >
                            <SaveIcon className="w-4 h-4" /> Apply Changes
                        </button>
                    </div>
                </div>
            )}

            {/* VNC Frame */}
            <div className="flex-1 bg-black relative">
                <iframe
                    src={url}
                    className="w-full h-full border-0"
                    allowFullScreen
                    title="VNC Viewer"
                    allow="autoplay; clipboard-write; microphone; camera"
                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-pointer-lock allow-modals"
                    referrerPolicy="no-referrer"
                />
            </div>
        </div>
    );
};

export default VirtualMachine;
