#!/bin/sh
set -e

echo "==> Configuring Aetheria OS..."

# Install required packages (including build tools for native npm modules)
apk update
apk add --no-cache nodejs npm python3 sqlite openrc make g++

# Move the uploaded app files from /tmp/app to /app
mv /tmp/app /app

# Ensure we have the production dependencies compiled natively for Alpine
cd /app
rm -rf node_modules
npm install --production

# Remove build tools to keep the OS lightweight
apk del make g++

# Replace the default tty1 login prompt with our Restricted Shell
echo "==> Locking down tty1..."
sed -i 's/^tty1::respawn:\/sbin\/getty 38400 tty1/tty1::respawn:\/usr\/bin\/python3 \/app\/aetheria_shell.py/' /etc/inittab

# Lock down the root password just in case (disable password login)
passwd -l root

# Enable networking to start on boot automatically
rc-update add networking boot

echo "==> Aetheria OS Setup Complete!"
