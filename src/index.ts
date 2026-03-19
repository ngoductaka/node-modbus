import * as Modbus from 'jsmodbus';
import { SerialPort } from 'serialport';
import net from 'net';
import { config } from './config';
import logger from './logger';

async function main() {
  logger.info('Starting Nidec Modbus Autobox...');

  if (config.modbus.rtu.enabled) {
    logger.info(`Connecting to Modbus RTU at __ ${config.modbus.rtu.path} __ (${config.modbus.rtu.baudRate} baud)...`);

    try {
      const socket = new SerialPort({
        path: config.modbus.rtu.path,
        baudRate: config.modbus.rtu.baudRate,
        dataBits: config.modbus.rtu.dataBits,
        stopBits: config.modbus.rtu.stopBits,
        parity: config.modbus.rtu.parity,
        autoOpen: false,
      });

      const client = new Modbus.client.RTU(socket, config.modbus.unitId);

      socket.on('open', () => {
        logger.info('Serial port opened successfully');
        startPolling(client);
      });

      socket.on('error', (err) => {
        logger.error(`Serial port error: ${err.message}`);
      });

      socket.open();
    } catch (error) {
      if (error instanceof Error) {
        logger.error(`Failed to initialize RTU: ${error.message}`);
      }
    }
  } else if (config.modbus.tcp.enabled) {
    logger.info(`Connecting to Modbus TCP at ${config.modbus.tcp.ip}:${config.modbus.tcp.port}...`);

    const socket = new net.Socket();
    const client = new Modbus.client.TCP(socket, config.modbus.unitId);

    const options = {
      host: config.modbus.tcp.ip,
      port: config.modbus.tcp.port,
    };

    socket.on('connect', () => {
      logger.info('TCP socket connected successfully');
      startPolling(client);
    });

    socket.on('error', (err) => {
      logger.error(`TCP socket error: ${err.message}`);
    });

    socket.connect(options);
  } else {
    logger.error('No Modbus strategy enabled. Please check .env file.');
  }
}

async function startPolling(client: any) {
  logger.info(`Starting poll cycle every ${config.modbus.pollInterval}ms`);

  setInterval(async () => {
    try {
      // Example: Read Holding Registers 0 to 9
      const resp = await client.readHoldingRegisters(0, 10);
      const values = resp.response.body.values;
      logger.info(`Poll Results (Registers 0-9): [${values.join(', ')}]`);

      // Do something with the data here...

    } catch (error) {
      if (error instanceof Error) {
        logger.error(`Read error: ${error.message}`);
      }
    }
  }, config.modbus.pollInterval);
}

// Handle termination gracefully
process.on('SIGINT', () => {
  logger.info('Shutting down...');
  process.exit();
});

main().catch((err) => {
  logger.error(`App crash: ${err.message}`);
});
