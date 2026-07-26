import os
import sys
import time

def clear_screen():
    os.system('cls' if os.name == 'nt' else 'clear')

def print_header():
    print("===================================================")
    print("          A E T H E R I A   O S   v 1.0            ")
    print("===================================================")
    print("\nStatus: \033[92m🟢 Server is Running Securely\033[0m")
    print("License: Verified (Next check in 29 mins)")
    print("\nAccess your Aetheria Attendance Portal at:")
    print("➔ https://192.168.1.50:3001\n")
    print("---------------------------------------------------")
    print("Type 'help' to see available commands.")

def main():
    clear_screen()
    print_header()
    
    while True:
        try:
            cmd = input("\nAetheria> ").strip().lower()
            
            if not cmd:
                continue
                
            if cmd == "help":
                print("\nAvailable Commands:")
                print("  status        - Check server health and IP address")
                print("  set-key       - Update the cloud license key")
                print("  restart       - Restart the internal server")
                print("  network       - Show network configuration")
                print("  factory-reset - Wipe all local database records")
                print("  exit          - [DEMO ONLY] Exit the shell")
                
            elif cmd == "status":
                print("\n[System Status]")
                print("CPU Usage: 4%")
                print("Memory: 112MB / 512MB")
                print("Web Portal: Active on Port 3001")
                print("Cloud License: VALID (Last checked 1 min ago)")
                
            elif cmd.startswith("set-key"):
                parts = cmd.split(maxsplit=1)
                if len(parts) > 1:
                    print(f"\nVerifying new license key: {parts[1]}...")
                    time.sleep(1)
                    print("\033[92mSuccess: License key updated and verified.\033[0m")
                else:
                    print("\nUsage: set-key <your-new-key>")
                    
            elif cmd == "restart":
                print("\nRestarting internal Aetheria services...")
                time.sleep(1)
                print("\033[92mServices restarted successfully.\033[0m")
                
            elif cmd == "network":
                print("\n[Network Configuration]")
                print("Mode: DHCP")
                print("IP Address: 192.168.1.50")
                print("Subnet: 255.255.255.0")
                
            elif cmd == "factory-reset":
                confirm = input("\nWARNING: This will wipe all attendance and user data.\nType 'CONFIRM' to proceed: ")
                if confirm == "CONFIRM":
                    print("\nWiping database...")
                    time.sleep(1)
                    print("Factory reset complete. Please restart the system.")
                else:
                    print("\nFactory reset aborted.")
                    
            elif cmd == "exit":
                print("\nExiting demo...")
                sys.exit(0)
                
            # Here is the Trap!
            elif cmd in ["ls", "dir", "cd", "cat", "nano", "vi", "vim", "rm", "mkdir", "pwd", "bash", "sh"]:
                print(f"\n\033[91mSECURITY ALERT: Command '{cmd}' is blocked.\033[0m")
                print("You are in a restricted environment. File system access is denied.")
                
            else:
                print(f"\nCommand not recognized: '{cmd}'. Type 'help' for available commands.")
                
        except KeyboardInterrupt:
            # Trap Ctrl+C so they can't break out easily
            print("\n\nUse the 'exit' command to leave the demo.")
            
if __name__ == "__main__":
    main()
