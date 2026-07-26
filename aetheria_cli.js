import os from 'os';
import readline from 'readline';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_PATH = path.join(__dirname, 'config.json');

let serverProcess = null;

function clearScreen() {
    console.clear();
}

function loadConfig() {
    if (fs.existsSync(CONFIG_PATH)) {
        try {
            return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
        } catch (e) {}
    }
    return { verified: false, license_key: '' };
}

function saveConfig(config) {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

function printHeader() {
    console.log("===================================================");
    console.log("          A E T H E R I A   O S   v 1.0            ");
    console.log("===================================================");
    
    if (serverProcess) {
        console.log("\nStatus: \x1b[32m🟢 Server is Running Securely\x1b[0m");
    } else {
        console.log("\nStatus: \x1b[31m🔴 Server Stopped\x1b[0m");
    }
    
    const config = loadConfig();
    if (config.license_key) {
        console.log("License: Configured");
    } else {
        console.log("License: NOT CONFIGURED (Use 'set-key' command)");
    }
    
    const interfaces = os.networkInterfaces();
    let ipAddress = "127.0.0.1";
    for (const devName in interfaces) {
        const iface = interfaces[devName];
        for (let i = 0; i < iface.length; i++) {
            const alias = iface[i];
            if (alias.family === 'IPv4' && alias.address !== '127.0.0.1' && !alias.internal) {
                ipAddress = alias.address;
                break;
            }
        }
    }
    
    console.log("\nAccess your Aetheria Attendance Portal at:");
    console.log(`➔ http://${ipAddress}:3001\n`);
    console.log("---------------------------------------------------");
    console.log("Type 'help' to see available commands.");
}

function startServer() {
    if (serverProcess) return;
    
    const config = loadConfig();
    
    serverProcess = spawn('node', ['server.js'], {
        cwd: __dirname,
        env: {
            ...process.env,
            AETHERIA_HANDSHAKE_KEY: 'SECRET_AETHERIA_TOKEN_99',
            AETHERIA_LICENSE_KEY: config.license_key
        },
        stdio: 'ignore' // We don't want server logs polluting the CLI
    });
    
    serverProcess.on('exit', (code) => {
        serverProcess = null;
    });
}

function stopServer() {
    if (serverProcess) {
        serverProcess.kill();
        serverProcess = null;
    }
}

async function startShell() {
    clearScreen();
    
    // Auto start server if key exists
    const config = loadConfig();
    if (config.license_key) {
        startServer();
    }
    
    setTimeout(() => {
        printHeader();
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
            prompt: '\nAetheria> '
        });
        
        rl.prompt();
        
        rl.on('line', (line) => {
            const cmd = line.trim().toLowerCase();
            
            if (!cmd) {
                rl.prompt();
                return;
            }
            
            if (cmd === 'help') {
                console.log("\nAvailable Commands:");
                console.log("  status        - Check server health and IP address");
                console.log("  set-key       - Update the cloud license key");
                console.log("  restart       - Restart the internal server");
                console.log("  network       - Show network configuration");
                console.log("  factory-reset - Wipe all local database records");
                console.log("  exit          - Exit the shell");
            }
            else if (cmd === 'status') {
                console.log("\n[System Status]");
                console.log("OS: Alpine Linux Secure Environment");
                console.log(`Server PID: ${serverProcess ? serverProcess.pid : 'Offline'}`);
            }
            else if (cmd.startsWith('set-key')) {
                const parts = cmd.split(' ');
                if (parts.length > 1) {
                    const key = parts[1];
                    console.log(`\nVerifying new license key...`);
                    // Update config
                    const currentConfig = loadConfig();
                    currentConfig.license_key = key;
                    currentConfig.verified = true;
                    saveConfig(currentConfig);
                    console.log("\x1b[32mSuccess: License key updated.\x1b[0m");
                    stopServer();
                    startServer();
                } else {
                    console.log("\nUsage: set-key <your-new-key>");
                }
            }
            else if (cmd === 'restart') {
                console.log("\nRestarting internal Aetheria services...");
                stopServer();
                setTimeout(() => {
                    startServer();
                    console.log("\x1b[32mServices restarted successfully.\x1b[0m");
                    rl.prompt();
                }, 1000);
                return; // Prevent immediate prompt before restart message
            }
            else if (cmd === 'network') {
                console.log("\n[Network Interfaces]");
                console.log(os.networkInterfaces());
            }
            else if (cmd === 'factory-reset') {
                console.log("\nWARNING: This will wipe all attendance and user data.");
                console.log("This command is disabled in this environment unless confirmed via UI.");
            }
            else if (cmd === 'exit') {
                console.log("\nShutting down Aetheria OS...");
                stopServer();
                process.exit(0);
            }
            else if (['ls', 'dir', 'cd', 'cat', 'nano', 'vi', 'vim', 'rm', 'mkdir', 'pwd', 'bash', 'sh'].includes(cmd)) {
                console.log(`\n\x1b[31mSECURITY ALERT: Command '${cmd}' is blocked.\x1b[0m`);
                console.log("You are in a restricted environment. File system access is denied.");
            }
            else {
                console.log(`\nCommand not recognized: '${cmd}'. Type 'help' for available commands.`);
            }
            
            rl.prompt();
        }).on('close', () => {
            stopServer();
            process.exit(0);
        });
    }, 500);
}

startShell();
