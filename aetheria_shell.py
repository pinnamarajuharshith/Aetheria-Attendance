import os
import sys
import time
import json
import subprocess
import socket
import urllib.request
import urllib.error
import threading
import requests
import urllib3
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
from datetime import datetime

from textual.app import App, ComposeResult
from textual.containers import Container, Horizontal, Vertical
from textual.widgets import Header, Footer, Static, Input, Log, ProgressBar, Label
from textual.reactive import reactive
from textual import work

def get_base_path():
    if getattr(sys, 'frozen', False):
        return os.path.dirname(sys.executable)
    return os.path.dirname(os.path.abspath(__file__))

BASE_PATH = get_base_path()
CONFIG_PATH = os.path.join(BASE_PATH, 'config.json')

class AetheriaShellApp(App):
    CSS = """
    Screen {
        layout: horizontal;
    }
    
    #left-pane {
        width: 70%;
        height: 100%;
        border-right: solid green;
    }
    
    #right-pane {
        width: 30%;
        height: 100%;
        background: $panel;
        padding: 1;
    }
    
    #main-log {
        height: 1fr;
        border: solid gray;
    }
    
    #command-input {
        dock: bottom;
    }
    
    .progress-container {
        padding: 1;
        margin: 1;
        border: solid white;
        display: none;
    }
    """
    
    BINDINGS = [
        ("ctrl+c", "quit", "Exit"),
        ("ctrl+r", "restart_server", "Restart Server")
    ]

    def __init__(self):
        super().__init__()
        self.server_process = None
        self.config = self.load_config()
        
    def load_config(self):
        if os.path.exists(CONFIG_PATH):
            try:
                with open(CONFIG_PATH, 'r') as f:
                    return json.load(f)
            except Exception:
                pass
        return {
            'verified': False, 
            'license_key': '',
            'company_name': 'Aetheria',
            'cloudflare_domain': 'auto',
            'report_frequency': 'weekly'
        }

    def save_config(self, config):
        with open(CONFIG_PATH, 'w') as f:
            json.dump(config, f, indent=4)
        self.config = config

    def compose(self) -> ComposeResult:
        yield Header(show_clock=True)
        
        with Horizontal():
            with Vertical(id="left-pane"):
                with Container(id="boot-sequence", classes="progress-container"):
                    yield Label("Booting Attendance System...")
                    yield ProgressBar(id="prog-attendance", total=100)
                    yield Label("Booting Digital Twin Core...")
                    yield ProgressBar(id="prog-digital-twin", total=100)
                    
                yield Log(id="main-log", highlight=True)
                yield Input(placeholder="Aetheria> Type command here...", id="command-input")
                
            with Vertical(id="right-pane"):
                yield Label("📡 Mothership Notifications", classes="text-bold")
                yield Static("-------------------------")
                yield Log(id="notification-log")
                
        yield Footer()

    def on_mount(self) -> None:
        self.log_main("===================================================")
        self.log_main("          A E T H E R I A   O S   v 2.0            ")
        self.log_main("===================================================")
        self.log_main("Type 'help' for commands. Starting boot sequence...")
        
        self.run_boot_sequence()
        self.poll_mothership()
        
    @work(thread=True)
    def run_boot_sequence(self):
        self.call_from_thread(self.show_progress)
        
        # Simulate Attendance Boot
        for i in range(101):
            self.call_from_thread(self.update_progress, "prog-attendance", i)
            time.sleep(0.02)
            
        # Simulate Digital Twin Boot
        for i in range(101):
            self.call_from_thread(self.update_progress, "prog-digital-twin", i)
            time.sleep(0.015)
            
        self.call_from_thread(self.hide_progress)
        
        if self.config.get("license_key"):
            self.start_server()
        else:
            self.call_from_thread(self.log_main, "[!] License Key not configured. Please use 'set-key' command.")

    def show_progress(self):
        self.query_one("#boot-sequence").display = "block"
        self.query_one("#main-log").display = "none"

    def hide_progress(self):
        self.query_one("#boot-sequence").display = "none"
        self.query_one("#main-log").display = "block"
        self.log_main("[+] Boot sequence complete.")

    def update_progress(self, prog_id: str, advance: float):
        pb = self.query_one(f"#{prog_id}", ProgressBar)
        pb.progress = advance
        
    def log_main(self, message: str):
        log = self.query_one("#main-log", Log)
        log.write_line(message)
        
    def log_notification(self, message: str):
        log = self.query_one("#notification-log", Log)
        time_str = datetime.now().strftime("%H:%M")
        log.write_line(f"[{time_str}] {message}")

    def verify_key(self, key: str) -> bool:
        self.log_main(f"Verifying key with mothership (api.aetheriatechnologies.com)...")
        # Actual Mothership verification
        try:
            # Note: For production this would point to auth.aetheriatechnologies.com
            # Currently pointing to the local cloud-licensing Mothership for testing
            resp = requests.post('https://localhost:3000/api/verify-key', json={'key': key, 'hwid': 'shell-hwid-001'}, verify=False, timeout=5)
            data = resp.json()
            if data.get('success'):
                self.log_main(f"Key Verified. Welcome {data.get('company', 'Company')}.")
                return True
            else:
                self.log_main(f"Verification Failed: {data.get('error', 'Unknown Error')}")
                return False
        except Exception as e:
            self.log_main(f"Failed to reach Mothership: {e}")
            return False

    def start_server(self):
        if self.server_process and self.server_process.poll() is None:
            return
            
        self.log_main("[+] Starting Internal Aetheria Server...")
        env = os.environ.copy()
        env['AETHERIA_LICENSE_KEY'] = self.config.get('license_key', '')
        env['AETHERIA_COMPANY_NAME'] = self.config.get('company_name', 'Aetheria')
        env['AETHERIA_CLOUDFLARE_DOMAIN'] = self.config.get('cloudflare_domain', 'auto')
        
        node_exe = os.path.join(BASE_PATH, 'node.exe')
        if not os.path.exists(node_exe):
            node_exe = 'node'
            
        server_script = os.path.join(BASE_PATH, 'server.js')
        
        try:
            self.server_process = subprocess.Popen(
                [node_exe, server_script],
                env=env,
                cwd=BASE_PATH,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            self.call_from_thread(self.log_main, "[+] Server is Running Securely on Port 3001")
        except Exception as e:
            self.call_from_thread(self.log_main, f"[-] Error starting server: {e}")

    def stop_server(self):
        if self.server_process:
            try:
                self.server_process.terminate()
                self.server_process.wait(timeout=3)
            except Exception:
                pass
            self.server_process = None
            self.log_main("[-] Server Stopped")

    @work(thread=True)
    def poll_mothership(self):
        """Poll the mothership for notifications."""
        first_poll = True
        last_notifs = []
        while True:
            key = self.config.get("license_key", "")
            if key:
                if first_poll:
                    self.call_from_thread(self.log_notification, "Connected to Mothership.")
                    first_poll = False
                
                try:
                    resp = requests.get('https://localhost:3000/api/notifications', verify=False, timeout=3)
                    data = resp.json()
                    if data.get('success'):
                        notifs = data.get('data', [])
                        # Just a simple check to see if new notifications arrived (in memory logic for demo)
                        current_ids = [n.get('id') for n in notifs]
                        if current_ids != last_notifs:
                            for n in notifs:
                                if n.get('id') not in last_notifs:
                                    prefix = "[CRITICAL]" if n.get('type') == 'critical' else "[WARNING]" if n.get('type') == 'warning' else "[INFO]"
                                    self.call_from_thread(self.log_notification, f"{prefix} {n.get('title')}: {n.get('message')}")
                            last_notifs = current_ids
                except Exception:
                    pass
            time.sleep(10) # Poll every 10 seconds

    async def on_input_submitted(self, event: Input.Submitted) -> None:
        cmd_str = event.value.strip()
        if not cmd_str:
            return
            
        event.input.value = ""
        self.log_main(f"> {cmd_str}")
        
        parts = cmd_str.split()
        cmd = parts[0].lower()
        
        if cmd == "help":
            self.log_main("Available Commands:")
            self.log_main("  status       - Check server health")
            self.log_main("  set-key      - Set Cloud License Key (set-key <key>)")
            self.log_main("  set-company  - Set Company Name for isolation (set-company <name>)")
            self.log_main("  set-domain   - Set Cloudflare Domain (set-domain <domain.com>)")
            self.log_main("  set-report   - Set email report frequency (set-report daily|weekly)")
            self.log_main("  restart      - Restart internal server")
            self.log_main("  exit         - Exit shell")
            
        elif cmd == "status":
            self.log_main("[System Status]")
            if self.server_process and self.server_process.poll() is None:
                self.log_main(f"Server: Online (PID: {self.server_process.pid})")
            else:
                self.log_main("Server: Offline")
            self.log_main(f"Company: {self.config.get('company_name')}")
            self.log_main(f"Domain: {self.config.get('cloudflare_domain')}")
            self.log_main(f"Reporting: {self.config.get('report_frequency')}")
            
        elif cmd == "set-key":
            if len(parts) > 1:
                self.action_set_key(parts[1])
            else:
                self.log_main("Usage: set-key <your-new-key>")
                
        elif cmd == "set-company":
            if len(parts) > 1:
                name = " ".join(parts[1:])
                self.config['company_name'] = name
                self.save_config(self.config)
                self.log_main(f"[+] Company name updated to '{name}'")
                self.action_restart_server()
            else:
                self.log_main("Usage: set-company <Name>")
                
        elif cmd == "set-domain":
            if len(parts) > 1:
                self.config['cloudflare_domain'] = parts[1]
                self.save_config(self.config)
                self.log_main(f"[+] Domain updated to '{parts[1]}'")
            else:
                self.log_main("Usage: set-domain <domain.com>")
                
        elif cmd == "set-report":
            if len(parts) > 1 and parts[1] in ["daily", "weekly", "monthly"]:
                self.config['report_frequency'] = parts[1]
                self.save_config(self.config)
                self.log_main(f"[+] Report frequency set to {parts[1]}")
            else:
                self.log_main("Usage: set-report daily|weekly|monthly")
                
        elif cmd == "restart":
            self.action_restart_server()
            
        elif cmd == "exit":
            self.stop_server()
            self.exit()
            
        elif cmd in ["ls", "dir", "cd", "cat", "nano", "vi", "vim", "rm", "mkdir", "pwd", "bash", "sh"]:
            self.log_main(f"[-] SECURITY ALERT: Command '{cmd}' is blocked.")
        else:
            self.log_main(f"Command not recognized: '{cmd}'")

    @work(thread=True)
    def action_set_key(self, key: str):
        if self.verify_key(key):
            self.config['license_key'] = key
            self.config['verified'] = True
            self.save_config(self.config)
            self.call_from_thread(self.log_main, "[+] License Key Verified and Saved.")
            self.call_from_thread(self.log_notification, "License Activation Successful.")
            self.call_from_thread(self.action_restart_server)
        else:
            self.call_from_thread(self.log_main, "[-] Invalid License Key. Verification failed.")

    def action_restart_server(self):
        self.log_main("Restarting services...")
        self.stop_server()
        if self.config.get("license_key"):
            self.start_server()
        else:
            self.log_main("[-] Cannot start server without a valid license key.")

if __name__ == "__main__":
    app = AetheriaShellApp()
    app.run()
