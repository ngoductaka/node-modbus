import dotenv from 'dotenv';
dotenv.config();

export const config = {
  modbus: {
    rtu: {
      enabled: process.env.MODBUS_RTU_ENABLED === 'true',
      path: process.env.MODBUS_RTU_PATH || '/dev/ttyUSB0',
      baudRate: parseInt(process.env.MODBUS_RTU_BAUD || '9600', 10),
      dataBits: (parseInt(process.env.MODBUS_RTU_DATA_BITS || '8', 10) as 5 | 6 | 7 | 8),
      stopBits: (parseInt(process.env.MODBUS_RTU_STOP_BITS || '1', 10) as 1 | 2),
      parity: (process.env.MODBUS_RTU_PARITY || 'none') as 'none' | 'even' | 'mark' | 'odd' | 'space',
    },
    tcp: {
      enabled: process.env.MODBUS_TCP_ENABLED === 'true',
      ip: process.env.MODBUS_TCP_IP || '127.0.0.1',
      port: parseInt(process.env.MODBUS_TCP_PORT || '502', 10),
    },
    unitId: parseInt(process.env.MODBUS_UNIT_ID || '1', 10),
    pollInterval: parseInt(process.env.POLL_INTERVAL_MS || '3000', 10),
  },
};
