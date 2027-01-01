import React, { useState } from 'react';

interface AdminNotificationsProps {
    currentUser: { email: string; name?: string; };
}

const AdminNotifications: React.FC<AdminNotificationsProps> = ({ currentUser }) => {
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState('');

    const sendTest = async (type: 'push' | 'email' | 'in-app') => {
        setStatus(`Sending ${type} notification...`);
        try {
            const res = await fetch('/api/notifications/test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, message, email: currentUser.email })
            });
            const data = await res.json();
            if (data.success) {
                setStatus(`Success: ${data.message}`);
                if (type === 'in-app' && 'Notification' in window && Notification.permission === 'granted') {
                    new Notification('Aetheria System Notification', {
                        body: message || 'In-App & Desktop Alert test successful!',
                        icon: '/pwa-192x192.png'
                    });
                }
            } else {
                setStatus(`Error: ${data.error || data.message}`);
            }
        } catch (err: any) {
            setStatus(`Failed to connect to backend: ${err.message}`);
        }
    };


    const testChromeAlert = () => {
        if (!('Notification' in window)) {
            setStatus('Error: This browser does not support desktop notifications.');
            return;
        }

        const showLocalNotification = () => {
            try {
                navigator.serviceWorker.getRegistration().then((registration) => {
                    if (registration) {
                        registration.showNotification('Chrome Desktop Alert', {
                            body: message || 'This is a native Chrome Desktop notification test.',
                            icon: '/pwa-192x192.png',
                            vibrate: [200, 100, 200]
                        });
                        setStatus('Chrome Notification Sent via Service Worker!');
                    } else {
                        throw new Error('No service worker');
                    }
                }).catch(() => {
                    const notification = new Notification('Chrome Desktop Alert', {
                        body: message || 'This is a native Chrome Desktop notification test.',
                        icon: '/pwa-192x192.png'
                    });
                    notification.onclick = () => window.focus();
                    setStatus('Success: Triggered native Chrome Desktop Notification!');
                });
            } catch (err) {
                const notification = new Notification('Chrome Desktop Alert', {
                    body: message || 'This is a native Chrome Desktop notification test.',
                    icon: '/pwa-192x192.png'
                });
                notification.onclick = () => window.focus();
                setStatus('Success: Triggered native Chrome Desktop Notification!');
            }
        };

        if ('Notification' in window && Notification.permission === 'granted') {
            showLocalNotification();
        } else {
            ('Notification' in window ? Notification.requestPermission() : Promise.resolve('denied')).then((permission) => {
                if (permission === 'granted') {
                    showLocalNotification();
                } else {
                    setStatus('Error: Notification permission denied by user.');
                }
            });
        }
    };

    return (
        <div className="p-6 h-full bg-gray-50 flex flex-col items-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Notification Tester</h1>
            <div className="w-full max-w-xl bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <p className="text-gray-600 mb-6">Use this panel to test the system's notification delivery mechanisms and Chrome desktop alerts.</p>
                
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Test Message</label>
                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-brand-primary"
                        rows={4}
                        placeholder="Enter test message payload here..."
                    ></textarea>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                    <button
                        onClick={() => sendTest('in-app')}
                        className="bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        Test In-App
                    </button>
                    <button
                        onClick={testChromeAlert}
                        className="bg-amber-600 text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-amber-700 transition-colors shadow-sm"
                    >
                        Test Chrome Alert
                    </button>
                    <button
                        onClick={() => sendTest('push')}
                        className="bg-purple-600 text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors shadow-sm"
                    >
                        Test Web Push
                    </button>
                    <button
                        onClick={() => sendTest('email')}
                        className="bg-green-600 text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm"
                    >
                        Test SMTP Email
                    </button>
                </div>

                {status && (
                    <div className="p-4 bg-gray-100 rounded text-gray-700 font-mono text-sm border border-gray-200">
                        {status}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminNotifications;
