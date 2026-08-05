<div align="center">
  <img src="https://aetheriatechnologies.com/favicon.png" alt="Aetheria Technologies Logo" width="120"/>

  # Aetheria Presence
  
  **Automated Attendance & Tracking System**

  [![Maintained by Aetheria Technologies](https://img.shields.io/badge/Maintained%20by-Aetheria%20Technologies-8A2BE2?style=for-the-badge)](https://etheriatechnologies.com)
</div>

---

## ⚙️ Overview

**Aetheria Presence** is a streamlined, high-performance automated attendance and tracking system. Designed for minimal friction and maximum reliability, it bridges web-based automation with a native mobile experience to ensure accurate presence tracking across all organizational levels.

## 🛠️ System Architecture

The application is built on a highly efficient, platform-agnostic stack designed for offline capability and seamless data synchronization:

*   **Backend Automation:** Powered by **Google Apps Script** to handle logic, automated workflows, and secure data routing.
*   **Web Core:** Built as a **Progressive Web App (PWA)**, utilizing advanced caching logic to ensure the application remains functional even in low-connectivity environments.
*   **Native Mobile:** Wrapped using **Capacitor** to deliver a fully native Android build and experience.

## ✨ Key Features

*   **Automated Data Sync:** Real-time and batched data processing via Google Apps Script.
*   **Offline-First Reliability:** Aggressive PWA caching logic prevents data loss during network interruptions.
*   **Cross-Platform Deployment:** Maintain a single codebase while deploying to both the web and Android devices.
*   **Technical & Minimalist UI:** A clean, dark-themed interface focused on rapid data entry and system visibility.

## 🚀 Getting Started

### Prerequisites
*   Node.js & npm (for building the PWA and Capacitor wrapper)
*   Android Studio (for compiling the Capacitor Android build)
*   Google Workspace/Apps Script environment access

### Installation

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/your-username/aetheria-presence.git](https://github.com/your-username/aetheria-presence.git)
    cd aetheria-presence
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Apps Script**
    *   Deploy the `gas-backend` directory to your Google Apps Script project.
    *   Update the API endpoint URL in `src/config/environment.js`.

4.  **Build the Web App**
    ```bash
    npm run build
    ```

5.  **Sync & Build for Android (Capacitor)**
    ```bash
    npx cap sync android
    npx cap open android
    ```

## 👨‍💻 Architecture & Lead Development

Designed and maintained by **Harshith Varma**  
*Lead Systems Architect, Aetheria Technologies*

---

<div align="center">
  <small>© 2026 Aetheria Technologies. All Rights Reserved.</small>
</div>
