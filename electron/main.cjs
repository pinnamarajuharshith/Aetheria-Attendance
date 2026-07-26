const { app, BrowserWindow, ipcMain, safeStorage } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const { autoUpdater } = require('electron-updater');
const https = require('https');

let mainWindow;
let serverProcess;

function createGatewayWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 650,
    frame: false,
    transparent: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs')
    }
  });

  // Check if we are running in dev mode
  const isDev = process.env.NODE_ENV === 'development';

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173/#/setup');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'), { hash: 'setup' });
  }
}

function createDashboardWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs')
    }
  });

  const isDev = process.env.NODE_ENV === 'development';

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

function startBackendServer() {
  const isDev = process.env.NODE_ENV === 'development';
  // In production, server.js is packaged in resources
  const serverPath = isDev 
    ? path.join(__dirname, '../server.js')
    : path.join(process.resourcesPath, 'server.js');

  console.log('Spawning backend server at:', serverPath);

  serverProcess = spawn(process.execPath, [serverPath], {
    env: { 
      ...process.env, 
      AETHERIA_HANDSHAKE_KEY: '1',
      ELECTRON_RUN_AS_NODE: '1' 
    },
    stdio: 'pipe'
  });

  serverProcess.stdout.on('data', (data) => {
    console.log(`[Server]: ${data}`);
  });

  serverProcess.stderr.on('data', (data) => {
    console.error(`[Server Error]: ${data}`);
  });

  serverProcess.on('close', (code) => {
    console.log(`Server process exited with code ${code}`);
  });
}

function checkLicenseAndBoot() {
  if (!safeStorage.isEncryptionAvailable()) {
    console.warn('safeStorage is not available on this system.');
  }

  const fs = require('fs');
  const licensePath = path.join(app.getPath('userData'), 'license.dat');

  let hasValidLicense = false;
  if (fs.existsSync(licensePath)) {
    try {
      const encryptedKey = fs.readFileSync(licensePath);
      const decryptedKey = safeStorage.decryptString(encryptedKey);
      if (decryptedKey) {
        hasValidLicense = true;
        process.env.AETHERIA_LICENSE_KEY = decryptedKey;
      }
    } catch (e) {
      console.error('Failed to decrypt license key:', e);
    }
  }

  if (hasValidLicense) {
    // State 1 -> State 4: Silent boot straight to dashboard and start server
    startBackendServer();
    createDashboardWindow();
  } else {
    // State 2: First-Time Setup
    createGatewayWindow();
  }
}

app.whenReady().then(() => {
  // Initialize Auto Updater
  autoUpdater.checkForUpdatesAndNotify();

  checkLicenseAndBoot();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      checkLicenseAndBoot();
    }
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (serverProcess) {
    serverProcess.kill();
  }
});

// IPC Handlers
ipcMain.handle('verify-license', async (event, data) => {
  const { licenseKey, targetUrl, domain, dbPassword } = data;
  
  // Here we would do the outbound HTTPS POST request to verify the key.
  // Simulating network request
  return new Promise((resolve) => {
    setTimeout(() => {
      try {
        const fs = require('fs');
        const licensePath = path.join(app.getPath('userData'), 'license.dat');
        const encryptedKey = safeStorage.encryptString(licenseKey);
        fs.writeFileSync(licensePath, encryptedKey);

        const dbPassPath = path.join(app.getPath('userData'), 'db.dat');
        const encryptedDb = safeStorage.encryptString(dbPassword);
        fs.writeFileSync(dbPassPath, encryptedDb);

        process.env.AETHERIA_LICENSE_KEY = licenseKey;

        // Provision Database & Ollama in background
        require('./provision.cjs')(domain, dbPassword);

        resolve({ success: true });
      } catch (e) {
        resolve({ success: false, error: e.message });
      }
    }, 1500);
  });
});

ipcMain.handle('launch-dashboard', () => {
  startBackendServer();
  if (mainWindow) {
    mainWindow.close();
  }
  createDashboardWindow();
});

ipcMain.handle('window-control', (event, action) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win) return;
  switch(action) {
    case 'minimize':
      win.minimize();
      break;
    case 'maximize':
      if (win.isMaximized()) {
        win.unmaximize();
      } else {
        win.maximize();
      }
      break;
    case 'close':
      win.close();
      break;
  }
});
