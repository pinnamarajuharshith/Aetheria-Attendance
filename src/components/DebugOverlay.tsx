import React, { useEffect, useState } from 'react';

const DebugOverlay = () => {
  const [logs, setLogs] = useState<{ type: string; message: string; time: string }[]>([]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const originalConsoleLog = console.log;
    const originalConsoleError = console.error;
    const originalConsoleWarn = console.warn;

    const addLog = (type: string, ...args: any[]) => {
      const message = args.map(a => {
        try {
          return typeof a === 'object' ? JSON.stringify(a) : String(a);
        } catch (e) {
          return String(a);
        }
      }).join(' ');

      setLogs(prev => {
        const newLogs = [...prev, { type, message, time: new Date().toISOString() }];
        // Keep last 100 logs
        if (newLogs.length > 100) return newLogs.slice(newLogs.length - 100);
        return newLogs;
      });
    };

    console.log = (...args) => {
      originalConsoleLog(...args);
      addLog('log', ...args);
    };

    console.error = (...args) => {
      originalConsoleError(...args);
      addLog('error', ...args);
    };

    console.warn = (...args) => {
      originalConsoleWarn(...args);
      addLog('warn', ...args);
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      addLog('error', 'Unhandled Promise Rejection: ' + String(event.reason));
    };

    const handleError = (event: ErrorEvent) => {
      addLog('error', 'Uncaught Error: ' + event.message + ' at ' + event.filename + ':' + event.lineno);
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    return () => {
      console.log = originalConsoleLog;
      console.error = originalConsoleError;
      console.warn = originalConsoleWarn;
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, []);

  if (!visible) {
    return (
      <button 
        onClick={() => setVisible(true)}
        style={{
          position: 'fixed', bottom: 10, right: 10, zIndex: 999999,
          background: 'rgba(0,0,0,0.8)', color: 'white', padding: '5px 10px',
          border: '1px solid #444', borderRadius: '4px', fontSize: '12px'
        }}
      >
        Show Debug
      </button>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '50vh',
      background: 'rgba(0, 0, 0, 0.9)',
      color: '#00ff00',
      zIndex: 999999,
      overflowY: 'auto',
      fontFamily: 'monospace',
      fontSize: '10px',
      padding: '10px',
      borderBottom: '2px solid red'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
        <h3 style={{ margin: 0, color: 'white' }}>Debug Console</h3>
        <div>
          <button onClick={() => setLogs([])} style={{ marginRight: '10px', background: '#444', color: 'white', border: 'none', padding: '2px 8px' }}>Clear</button>
          <button onClick={() => setVisible(false)} style={{ background: '#444', color: 'white', border: 'none', padding: '2px 8px' }}>Hide</button>
        </div>
      </div>
      
      {logs.length === 0 && <div style={{ color: '#888' }}>No logs yet...</div>}
      
      {logs.map((log, i) => (
        <div key={i} style={{ 
          marginBottom: '4px', 
          wordWrap: 'break-word',
          color: log.type === 'error' ? '#ff4444' : log.type === 'warn' ? '#ffaa00' : '#00ff00' 
        }}>
          <span style={{ color: '#888', marginRight: '5px' }}>{log.time.split('T')[1].split('.')[0]}</span>
          <strong>[{log.type.toUpperCase()}]</strong> {log.message}
        </div>
      ))}
    </div>
  );
};

export default DebugOverlay;
