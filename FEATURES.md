# Aetheria Attendance — Features & Capabilities

Built by **Aetheria Technologies**.

## Implemented Modules
- **Web Dashboard (`src/`)**: React 18 + Vite + TailwindCSS interface with PWA support.
- **Realtime API Server (`server.js`)**: Express 5 + Socket.io backend with Helmet, CORS, and rate limiting.
- **Cross-Platform Clients**: Electron desktop packaging (`electron/`) and Capacitor Android app (`android_app/`).
- **Attendance, Timesheets & Payroll**: Check-in/out workflows, geofencing/maps (`leaflet`), OCR (`tesseract.js`), face verification (`face-api.js`), and PDF/CSV reporting (`jspdf`, `pdfkit`, `papaparse`).
- **CI & Security**: `Secret Scan`, `Semgrep Security Scan`, `npm test` (`tests/app.test.mjs`), `npm run build`, and `npm audit --audit-level=high`.
