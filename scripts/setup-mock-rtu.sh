#!/bin/bash

# --- Setup Virtual Serial Ports for Modbus RTU Testing ---
# This creates a pair of linked virtual ports on macOS/Linux.
# Anything written to one will be read from the other.

if ! command -v socat &> /dev/null
then
    echo "❌ socat not found. Please install it first:"
    echo "   macOS: brew install socat"
    echo "   Debian/Linux: sudo apt install socat"
    exit 1
fi

echo "🚀 Creating virtual serial port pair..."

# -d -d: show level 2 logging
# pty,raw,echo=0: create a pseudo-terminal
# link=/tmp/ttyMockServer: symbolic link to keep path constant
# link=/tmp/ttyMockAutobox: symbolic link to keep path constant

socat -d -d pty,raw,echo=0,link=/tmp/ttyMockServer pty,raw,echo=0,link=/tmp/ttyMockAutobox &

SOCAT_PID=$!

echo "✅ Virtual ports created:"
echo "   Server Port: /tmp/ttyMockServer"
echo "   Autobox Port: /tmp/ttyMockAutobox"
echo ""
echo "Press Ctrl+C to stop."

# Wait for socat to finish (or kill on Ctrl+C)
trap "kill $SOCAT_PID; rm /tmp/ttyMockServer /tmp/ttyMockAutobox; exit 0" SIGINT SIGTERM
wait $SOCAT_PID
