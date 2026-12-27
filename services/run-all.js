const { spawn } = require('node:child_process');
const path = require('node:path');

const svcs = [
  'services/payment/index.js',
  'services/inventory/index.js',
  'services/notify/index.js',
  'services/voucher/index.js',
  'services/order/index.js',
];

const procs = svcs.map(s => spawn(process.execPath, [path.join(__dirname, '..', s)], { stdio: 'inherit' }));
process.on('SIGINT', () => { procs.forEach(p => p.kill()); process.exit(0); });
