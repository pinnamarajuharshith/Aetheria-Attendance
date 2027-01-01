import './demoMock';
import 'core-js/stable';
import 'regenerator-runtime/runtime';
import React from 'react';
import ReactDOM from 'react-dom/client';
import './app.css';
import 'leaflet/dist/leaflet.css';
import App from './App';
import ErrorBoundary from './ErrorBoundary';
import OfflineFallback from './components/OfflineFallback';
import DebugOverlay from './components/DebugOverlay';
import { ThemeProvider } from './components/ThemeContextProvider';
import { registerSW } from 'virtual:pwa-register';

const updateSW = registerSW({
  onNeedRefresh() {
    if (confirm('New content available. Reload?')) {
      updateSW(true);
    }
  },
});
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      {/* <DebugOverlay /> */}
      <ThemeProvider>
        <OfflineFallback />
        <App />
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>
);