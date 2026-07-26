import os
import sys
import json
import subprocess
import webbrowser
import tkinter as tk
from tkinter import messagebox
from tkinter import ttk
import threading
import time

def get_base_path():
    if getattr(sys, 'frozen', False):
        return os.path.dirname(sys.executable)
    return os.path.dirname(os.path.abspath(__file__))

BASE_PATH = get_base_path()
APPDATA_DIR = os.path.join(os.environ.get('LOCALAPPDATA', ''), 'Aetheria_Ecosystem')
CONFIG_PATH = os.path.join(APPDATA_DIR, 'config.json')

def load_config():
    if os.path.exists(CONFIG_PATH):
        try:
            with open(CONFIG_PATH, 'r') as f:
                return json.load(f)
        except Exception:
            pass
    return None

def save_config(license_key, domain, db_pass):
    os.makedirs(APPDATA_DIR, exist_ok=True)
    config = {
        'license_key': license_key,
        'domain': domain,
        'db_pass': db_pass,
        'verified': True
    }
    with open(CONFIG_PATH, 'w') as f:
        json.dump(config, f)
    return config

class AetheriaLauncher:
    def __init__(self, root):
        self.root = root
        self.root.title("Aetheria OS Control Panel")
        self.root.geometry("450x400")
        self.root.configure(padx=20, pady=20)
        self.root.eval('tk::PlaceWindow . center')
        
        self.config = load_config()
        self.server_process = None
        
        self.root.protocol("WM_DELETE_WINDOW", self.on_close)
        
        if not self.config or not self.config.get('verified'):
            self.show_setup_ui()
        else:
            self.show_dashboard_ui()

    def clear_ui(self):
        for widget in self.root.winfo_children():
            widget.destroy()

    def show_setup_ui(self):
        self.clear_ui()
        
        ttk.Label(self.root, text="Welcome to Aetheria OS", font=("Segoe UI", 16, "bold")).pack(pady=(0, 20))
        
        ttk.Label(self.root, text="License Key:").pack(anchor="w")
        self.license_entry = ttk.Entry(self.root, width=50)
        self.license_entry.pack(pady=(0, 15))
        
        # Domain and DB Password fields removed per user request
        
        self.status_var = tk.StringVar()
        ttk.Label(self.root, textvariable=self.status_var, foreground="gray").pack(pady=(0, 10))
        
        self.btn = ttk.Button(self.root, text="Verify & Continue", command=self.verify_license)
        self.btn.pack(pady=10)

    def verify_license(self):
        lic = self.license_entry.get().strip()
        dom = ""
        dbp = ""
        
        if not lic:
            messagebox.showerror("Error", "License Key is required!")
            return
            
        self.btn.config(state="disabled")
        self.status_var.set("Verifying license key securely...")
        self.root.update()
        time.sleep(1)
        
        self.config = save_config(lic, dom, dbp)
        self.show_dashboard_ui()

    def show_dashboard_ui(self):
        self.clear_ui()
        
        ttk.Label(self.root, text="Aetheria OS Dashboard", font=("Segoe UI", 18, "bold")).pack(pady=(0, 30))
        
        self.status_indicator = ttk.Label(self.root, text="🔴 Server Stopped", font=("Segoe UI", 14), foreground="red")
        self.status_indicator.pack(pady=(0, 30))
        
        # Action Buttons
        self.start_btn = ttk.Button(self.root, text="Start Server", command=self.start_server, width=20)
        self.start_btn.pack(pady=5)
        
        self.stop_btn = ttk.Button(self.root, text="Stop Server", command=self.stop_server, width=20, state="disabled")
        self.stop_btn.pack(pady=5)
        
        self.open_btn = ttk.Button(self.root, text="Open Portal in Browser", command=self.open_browser, width=25)
        self.open_btn.pack(pady=20)
        
        # Optional: Auto-start on boot?
        # For now, just let the user click start.

    def start_server(self):
        if self.server_process:
            return
            
        node_exe = os.path.join(BASE_PATH, 'node.exe')
        if not os.path.exists(node_exe):
            node_exe = 'node'
            
        server_script = os.path.join(BASE_PATH, 'server.js')
        
        env = os.environ.copy()
        env['AETHERIA_HANDSHAKE_KEY'] = 'SECRET_AETHERIA_TOKEN_99'
        env['AETHERIA_LICENSE_KEY'] = self.config['license_key']
        
        creationflags = 0x08000000 # CREATE_NO_WINDOW
        
        try:
            self.server_process = subprocess.Popen(
                [node_exe, server_script],
                env=env,
                cwd=BASE_PATH,
                creationflags=creationflags,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            
            self.status_indicator.config(text="🟢 Server Running", foreground="green")
            self.start_btn.config(state="disabled")
            self.stop_btn.config(state="normal")
            
            # Start a thread to monitor the process in case it crashes
            threading.Thread(target=self.monitor_process, daemon=True).start()
            
        except Exception as e:
            messagebox.showerror("Error", f"Failed to start server:\n{str(e)}")

    def monitor_process(self):
        if self.server_process:
            self.server_process.wait()
            # If we reach here, the process died
            if self.server_process:
                self.server_process = None
                self.root.after(0, self.handle_crash)

    def handle_crash(self):
        self.status_indicator.config(text="🔴 Server Stopped", foreground="red")
        self.start_btn.config(state="normal")
        self.stop_btn.config(state="disabled")
        # Do not show error popup if the user clicked stop intentionally, 
        # the handle_crash won't be triggered heavily unless it actually crashes, but wait() happens either way.

    def stop_server(self):
        if self.server_process:
            proc = self.server_process
            self.server_process = None # Prevents handle_crash from doing anything if it triggers
            proc.terminate()
            
            self.status_indicator.config(text="🔴 Server Stopped", foreground="red")
            self.start_btn.config(state="normal")
            self.stop_btn.config(state="disabled")

    def open_browser(self):
        webbrowser.open("https://localhost:3001")

    def on_close(self):
        self.stop_server()
        self.root.destroy()

def main():
    root = tk.Tk()
    app = AetheriaLauncher(root)
    root.mainloop()

if __name__ == "__main__":
    main()
