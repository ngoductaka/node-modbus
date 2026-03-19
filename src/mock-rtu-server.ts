import * as Modbus from 'jsmodbus';
import { SerialPort } from 'serialport';
import logger from './logger';

/**
 * A Modbus RTU Mock Server
 * It listens on a serial port (real or virtual) and responds to Modbus RTU requests.
 */

const path = process.argv[2] || '/dev/ttyUSB0';
const baudRate = parseInt(process.argv[3] || '9600', 10);

logger.info(`🚛 Starting Modbus RTU Mock Server on ${path} (${baudRate} baud)...`);

try {
  const socket = new SerialPort({
    path: path,
    baudRate: baudRate,
    autoOpen: false,
  });

  const server = new Modbus.server.RTU(socket, {
    holding: Buffer.alloc(100),
  });

  // Initial values
  let frequency = 5000;

  function update() {
    frequency += Math.floor(Math.random() * 6) - 3;
    server.holding.writeUInt16BE(frequency, 0); // Reg 0
  }

  setInterval(update, 1000);

  socket.on('open', () => {
    logger.info(`✅ Serial port ${path} opened. Server is ready.`);
  });

  socket.on('error', (err) => {
    logger.error(`❌ Serial port error: ${err.message}`);
    if (err.message.includes('ENOENT')) {
      logger.error('Tip: For testing on Mac/Linux, you can create a virtual port pair using socat.');
    }
  });

  socket.open();

} catch (error) {
  if (error instanceof Error) {
    logger.error(`Failed to start RTU mock: ${error.message}`);
  }
}

process.on('SIGINT', () => {
    logger.info('Shutting down RTU mock server...');
    process.exit();
});
