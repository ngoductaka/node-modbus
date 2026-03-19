#!/bin/bash

# --- Nidec Modbus Autobox Installer for Debian Bookworm ---
set -e

echo "🚛 Starting installation on Debian Bookworm..."

# 1. Update and install build dependencies
sudo apt-get update && sudo apt-get install -y \
    curl \
    build-essential \
    python3 \
    make \
    g++

# 2. Install Node.js 20 (LTS) if not present
if ! command -v node &> /dev/null || [[ $(node -v) != v20* ]]; then
    echo "Installing Node.js 20 LTS..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
else
    echo "Node.js $(node -v) is already installed."
fi

# 3. Install NPM dependencies and Build
echo "Installing NPM packages and building project..."
npm install
npm run build

# 4. Setup Systemd Service
echo "Configuring Systemd service..."
SERVICE_FILE="deploy/modbus-autobox.service"
TARGET_SERVICE="/etc/systemd/system/modbus-autobox.service"

# Use the current user instead of assuming 'pi' (good for Raspberry Pi Bookworm)
CURRENT_USER=$(whoami)
sed -i "s/User=pi/User=$CURRENT_USER/g" "$SERVICE_FILE"
sed -i "s|WorkingDirectory=/home/pi/nidec-modbus-autobox|WorkingDirectory=$(pwd)|g" "$SERVICE_FILE"

sudo cp "$SERVICE_FILE" "$TARGET_SERVICE"
sudo systemctl daemon-reload
sudo systemctl enable modbus-autobox
sudo systemctl stop modbus-autobox # stop if running to refresh

echo "🎉 Installation complete!"
echo "Check your .env config and run: sudo systemctl start modbus-autobox"
echo "To view logs: journalctl -u modbus-autobox -f"
