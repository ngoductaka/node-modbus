# Nidec Modbus Autobox 🚛

A lightweight Node.js service to read Modbus data from Nidec devices or any Modbus-compatible hardware, designed to run on Raspberry Pi.

## 🚀 Getting Started

### 1. Installation

```bash
# Install dependencies
npm install

# Build for production
npm run build
```

### 2. Configuration

Edit the `.env` file to match your device settings.

#### For Serial (RS485):
- `MODBUS_RTU_ENABLED=true`
- `MODBUS_RTU_PATH=/dev/ttyUSB0` (Common for USB-RS485 adapters)
- `MODBUS_RTU_BAUD=9600`

#### For TCP (Ethernet):
- `MODBUS_TCP_ENABLED=true`
- `MODBUS_TCP_IP=192.168.1.xxx`
- `MODBUS_TCP_PORT=502`

### 3. Running

```bash
# Development (with auto-restart)
npm run dev

# Production
npm run build
npm start
```

---

## 🔧 Raspberry Pi Specifics

### 1. Serial Port Permissions
To access serial ports without `sudo`, add your user to the `dialout` group:
```bash
sudo usermod -a -G dialout $USER
# logout and login again for changes to take effect
```

### 2. Primary Serial Port aliases
- USB-to-RS485: `/dev/ttyUSB0`, `/dev/ttyUSB1`, etc.
- GPIO (Pins 14/15 - UART): `/dev/serial0` (alias)

> [!IMPORTANT]
> If using GPIO UART, remember to disable the serial console in `raspi-config` (Interface Options -> Serial Port -> Login shell: No, Hardware port: Yes).

### 3. Run on Boot (using PM2)
```bash
sudo npm install -g pm2
pm2 start dist/index.js --name modbus-autobox
pm2 save
pm2 startup
```

---

## 📗 Debian Bookworm (v12) Deployment

If you are running on **Raspberry Pi OS Bookworm**, follows these steps for a clean installation:

### 1. Automatic Install
```bash
# Make installer executable and run
chmod +x deploy/install-bookworm.sh
./deploy/install-bookworm.sh
```

### 2. Manual Systemd Setup
If you want to manage the service via `systemctl` (alternative to PM2):
```bash
sudo cp deploy/modbus-autobox.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable modbus-autobox
sudo systemctl start modbus-autobox
```

---

## 🐳 Docker Deployment

For containerized deployment (recommmended for cleaner isolation):

```bash
# Build the image
docker build -t modbus-autobox .

# Run the container (Mapping serial device)
docker run -d \
  --name modbus-autobox \
  --device=/dev/ttyUSB0:/dev/ttyUSB0 \
  -v $(pwd)/logs:/app/logs \
  modbus-autobox
```

---

## 🛠️ Testing & Simulation

You can test the application on your computer without any physical hardware using the built-in Mock Server:

### 1. Start the Mock Server
```bash
npm run mock
# It will simulate a device on port 5020 with values:
# Reg 0 (Frequency), Reg 1 (Current), Reg 2 (Temp)
```

### 2. Configure the Autobox for Local Test
Edit your `.env`:
```bash
MODBUS_RTU_ENABLED=false
MODBUS_TCP_ENABLED=true
MODBUS_TCP_IP=127.0.0.1
MODBUS_TCP_PORT=5020  # Matches mock server
```

### 3. Run the Autobox
```bash
npm run dev
```

### 4. Advanced: Faking Modbus RTU (Serial)
If you need to test Serial logic without a real RS485 adapter:

1.  **Install `socat`** (`brew install socat` or `apt-get install socat`).
2.  **Create virtual ports**:
    ```bash
    npm run mock:setup
    # This creates /tmp/ttyMockServer and /tmp/ttyMockAutobox
    ```
3.  **Start RTU Mock Server** (in a new terminal):
    ```bash
    npm run mock:rtu
    ```
4.  **Configure Autobox** in `.env`:
    ```bash
    MODBUS_RTU_ENABLED=true
    MODBUS_RTU_PATH=/tmp/ttyMockAutobox  # Autobox connects here
    ```
    *(Note: Using `/tmp/` paths avoids permission issues common with /dev/ on macOS).*

---

---

## 🛠️ Modbus Protocol Details

- **Unit ID**: Default is `1`.
- **Function Code 03**: Reading Holding Registers (used in the sample `src/index.ts`).
- **Function Code 04**: Reading Input Registers.
- **Function Code 06/16**: Writing Single/Multiple Registers.

Check your Nidec device manual for register addresses and mapping.
# node-modbus
