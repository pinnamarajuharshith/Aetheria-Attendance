import paramiko
from scp import SCPClient
import os

hostname = '192.168.29.38'
username = 'root'
password = 'aetheria@2010'
local_dir = r'C:\Users\DELL\Desktop\deploy'
remote_dir = '/root/deploy'

print(f"Connecting to {hostname}...")
ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(hostname, username=username, password=password)

print(f"Creating remote directory {remote_dir}...")
stdin, stdout, stderr = ssh.exec_command(f'mkdir -p {remote_dir}')
stdout.read()

print(f"Copying files from {local_dir} to {remote_dir}...")
with SCPClient(ssh.get_transport()) as scp:
    for filename in os.listdir(local_dir):
        local_path = os.path.join(local_dir, filename)
        if os.path.isfile(local_path):
            print(f"Uploading {filename}...")
            scp.put(local_path, remote_dir)

print("Executing setup script...")
stdin, stdout, stderr = ssh.exec_command(f'cd {remote_dir} && sh alpine_setup.sh')

# Print the output of the setup script
for line in stdout:
    print(line.strip())
    
for line in stderr:
    print(line.strip())

print("Setup script executed.")
ssh.close()
