# Aetheria Attendance

<h3 align="center">Enterprise Workforce Attendance, Site Operations &amp; Payroll Platform</h3>

<p align="center">
  Built by <strong>Aetheria Technologies</strong> ·
  <a href="FEATURES.md">Features &amp; Capabilities</a> ·
  <a href="SECURITY.md">Security Policy</a>
</p>

---

## Overview

**Aetheria Attendance** is a full-stack enterprise attendance, shift, and workforce operations platform built by **Aetheria Technologies**. It supports web, desktop (Electron), and mobile (Capacitor Android) clients with real-time sync, geofenced check-ins, payroll/timesheet workflows, and role-based access control.

---

## Architecture & Tech Stack

| Layer | Stack | Location |
| --- | --- | --- |
| **Frontend** | React 18, Vite, TailwindCSS, PWA | [`src/`](src/) |
| **Backend** | Node.js, Express 5, Socket.io | [`server.js`](server.js) |
| **Database** | SQLite / PostgreSQL / Supabase | [`database/`](database/) |
| **Desktop & Mobile** | Electron, Capacitor Android | [`electron/`](electron/), [`android_app/`](android_app/) |
| **CI / Security** | GitHub Actions (`Secret Scan`, `Semgrep`, `npm test`, `npm run build`, `npm audit`), Dependabot | [`.github/workflows/`](.github/workflows/) |
| **Hosting** | Vercel (`aetheria-attendance`, auto-preview on PRs, production on `main`) | `aetheria-attendance` |

---

## Core Capabilities

See **[FEATURES.md](FEATURES.md)** for the full capability breakdown:
- Real-time attendance tracking, geofencing, and shift scheduling
- Biometric / face-recognition and OCR document workflows
- Automated timesheets, payroll exports, and PDF/CSV reporting
- Multi-platform support (Web, Electron Desktop, Android APK)

---

## Contribution & Pull Request Guidelines

`main` is protected by the **`protect-main`** ruleset. Direct pushes and force pushes are blocked—every change must go through a Pull Request and receive owner approval before merging.

1. **Create a Feature Branch**:
   ```bash
   git checkout -b feat/<short-topic>
   ```
2. **Link an Issue**: Reference the matching issue in your PR description using `Closes #<issue-number>`.
3. **Keep Tests & Docs Updated**:
   - Add `node --test` cases in [`tests/`](tests/) for new behavior.
   - Update [FEATURES.md](FEATURES.md) when adding or modifying capabilities.
4. **Security & Repository Hygiene**:
   - **Never commit** `.env` files, API keys, SSH keys, `.db` / `.sqlite` databases, or one-off debug `.cjs` scripts. See [SECURITY.md](SECURITY.md).
5. **Owner Approval & Required Checks**:
   - Pull requests require **@pinnamarajuharshith** (Code Owner) approval and must pass `Secret Scan`, `Semgrep Security Scan`, `Build, Test & Audit`, and `Vercel`.
6. **Merge**: PRs require **linear history** (**Squash and merge**). Merging to `main` automatically deploys to production on Vercel.
