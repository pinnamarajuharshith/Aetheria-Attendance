#!/bin/bash

# Aetheria Standalone Attendance - Network Setup Script
# This script configures Cloudflare Tunnels for secure external access.

echo "=========================================================="
echo "    Aetheria Attendance - Network & Domain Setup          "
echo "=========================================================="
echo ""

# Check if cloudflared is installed, if not, install it
if ! command -v cloudflared &> /dev/null
then
    echo "[*] cloudflared not found. Installing..."
    curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
    sudo dpkg -i cloudflared.deb
    rm cloudflared.deb
    echo "[*] cloudflared installed successfully."
else
    echo "[*] cloudflared is already installed."
fi

echo ""
echo "How would you like to expose this server?"
echo "1) Use an Aetheria-provided domain (e.g., yourcompany.aetheriatechnologies.com)"
echo "2) Use your own custom domain / own Cloudflare account"
read -p "Select an option (1 or 2): " DOMAIN_CHOICE

echo ""

if [ "$DOMAIN_CHOICE" == "1" ]; then
    echo "--- Aetheria Managed Network ---"
    read -p "Enter your Company Name (no spaces, e.g., acmecorp): " COMPANY_NAME
    echo "To connect to ${COMPANY_NAME}.aetheriatechnologies.com, you need your Aetheria Tunnel Token."
    read -p "Enter the Tunnel Token provided by Aetheria Support: " TUNNEL_TOKEN

    echo "[*] Configuring Cloudflare Tunnel for ${COMPANY_NAME}..."
    
    # Save the company name to .env for the Node.js backend to know its own tenant ID
    grep -v "^TENANT_ID=" .env > .env.tmp 2>/dev/null || touch .env.tmp
    echo "TENANT_ID=${COMPANY_NAME}" >> .env.tmp
    mv .env.tmp .env
    
elif [ "$DOMAIN_CHOICE" == "2" ]; then
    echo "--- Custom Domain Setup ---"
    echo "You must have created a Tunnel in your own Cloudflare Zero Trust dashboard."
    read -p "Enter your Cloudflare Tunnel Token: " TUNNEL_TOKEN
    
    echo "[*] Configuring Cloudflare Tunnel for custom domain..."
else
    echo "[!] Invalid option selected. Exiting."
    exit 1
fi

# Stop existing service if it exists
sudo cloudflared service uninstall 2>/dev/null

# Install and start the new tunnel service
if [ -n "$TUNNEL_TOKEN" ]; then
    sudo cloudflared service install "$TUNNEL_TOKEN"
    sudo systemctl start cloudflared
    sudo systemctl enable cloudflared
    echo ""
    echo "=========================================================="
    echo " SUCCESS! The tunnel has been configured and started.     "
    echo " The server is now securely accessible from the internet. "
    echo "=========================================================="
else
    echo "[!] Error: No token provided. Setup aborted."
    exit 1
fi
