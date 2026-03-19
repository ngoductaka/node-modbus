import * as Modbus from 'jsmodbus';
import net from 'net';
import logger from './logger';

/**
 * A simple Modbus TCP Mock Server to test the Autobox
 * It simulates a Nidec device with some dynamic holding registers.
 */

const netServer = new net.Server();
const server = new Modbus.server.TCP(netServer, {
  holding: Buffer.alloc(100), // Create 50 holding registers (100 bytes)
});

// Initial values for our "Device"
let frequency = 5000; // 50.00 Hz
let current = 120;    // 1.20 A
let temperature = 35; // 35 C

function updateRegisters() {
  // Simulate some fluctuations
  frequency += Math.floor(Math.random() * 10) - 5;
  current += Math.floor(Math.random() * 5) - 2;
  temperature += Math.random() * 0.1;

  // Write to registers (Big Endian)
  // Register 0: Frequency
  server.holding.writeUInt16BE(frequency, 0);
  // Register 1: Current
  server.holding.writeUInt16BE(current, 2);
  // Register 2: Temperature
  server.holding.writeUInt16BE(Math.floor(temperature * 10), 4);
  // Registers 3-9: Just zero/static for now
  for (let i = 3; i < 10; i++) {
    server.holding.writeUInt16BE(0, i * 2);
  }
}

netServer.listen(5020, () => {
  logger.info('🚀 Modbus Mock Server listening on port 5020');
  logger.info('Reg 0: Frequency (Hz * 100)');
  logger.info('Reg 1: Current (A * 100)');
  logger.info('Reg 2: Temperature (C * 10)');
});

// Update every second
setInterval(updateRegisters, 1000);

// Handle connections for logging
netServer.on('connection', (socket) => {
  logger.info(`New client connected: ${socket.remoteAddress}`);
});

process.on('SIGINT', () => {
    logger.info('Shutting down mock server...');
    process.exit();
});
