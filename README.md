# Aetheria Attendance — Self-Resetting Demo

Standalone client-side demo sandbox of the Aetheria Attendance System.
Zero live backend, zero database, zero secrets, zero external AI API calls.

## Demo Credentials
| Account | Email | Password | Role |
|---|---|---|---|
| **Demo Admin** | `demo.admin@example.com` | `DemoAdmin#2026` | `Admin` |
| **Demo User** | `demo.user@example.com` | `DemoUser#2026` | `Employee` |

## Auto-Reset Behavior
- Every change stays isolated in the visitor's browser `localStorage`.
- Everything automatically reverts to the original seeded state:
  1. Immediately on **Logout**, OR
  2. Automatically after **10 minutes** (live countdown shown bottom-right), OR
  3. On clicking **Reset** in the floating demo badge.

## Deploy
- Built with Vite (`npm run build` → `dist/`).
- Configured in `vercel.json` for iframe embedding (`Content-Security-Policy: frame-ancestors *`).
