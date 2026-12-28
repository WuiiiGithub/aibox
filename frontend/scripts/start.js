#!/usr/bin/env node
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const qrcode = require('qrcode-terminal');

const args = process.argv.slice(2);
let port = 8081;
for (let i = 0; i < args.length; i += 1) {
  if ((args[i] === '--port' || args[i] === '-p') && args[i + 1]) port = Number(args[i + 1]);
  if (args[i].startsWith('--port=')) port = Number(args[i].split('=')[1]);
}

function getLanAddress() {
  const nets = os.networkInterfaces();
  const addrs = [];
  Object.values(nets).forEach((list) => {
    (list || []).forEach((n) => {
      const isV4 = n.family === 'IPv4' || n.family === 4;
      if (isV4 && !n.internal) addrs.push(n.address);
    });
  });
  const isPrivate = (ip) =>
    /^192\.168\./.test(ip) || /^10\./.test(ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(ip);
  return addrs.find(isPrivate) || addrs[0] || '127.0.0.1';
}

const lanIp = getLanAddress();

const pkgDir = path.dirname(require.resolve('expo/package.json'));
const localBin = path.join(pkgDir, 'bin', 'cli');
const child = fs.existsSync(localBin)
  ? spawn(process.execPath, [localBin, 'start', ...args], {
      stdio: ['inherit', 'pipe', 'inherit'],
      env: { ...process.env, EXPO_NO_QR_CODE: '1' },
    })
  : spawn('npx', ['expo', 'start', ...args], {
      stdio: ['inherit', 'pipe', 'inherit'],
      env: { ...process.env, EXPO_NO_QR_CODE: '1' },
    });

let printedPort = null;
let pending = '';
let scanText = '';

function showWebQr(p) {
  if (!p || printedPort === p) return;
  printedPort = p;
  const localUrl = `http://localhost:${p}`;
  const lanUrl = `http://${lanIp}:${p}`;
  process.stdout.write('\n');
  process.stdout.write('  AI Box — open in browser (no Expo Go needed)\n');
  process.stdout.write(`  Desktop browser : ${localUrl}\n`);
  process.stdout.write(`  Phone browser   : ${lanUrl}  (same Wi-Fi)\n`);
  process.stdout.write('  Scan the QR below — it encodes the http:// web link:\n\n');
  qrcode.generate(lanUrl, { small: true });
  process.stdout.write('\n');
}

child.stdout.on('data', (chunk) => {
  scanText = (scanText + chunk.toString()).slice(-4000);
  const text = chunk.toString();
  pending += text;
  const lines = pending.split(/\r?\n/);
  pending = lines.pop();
  lines.forEach((line) => {
    if (line.includes('exp://')) return;
    if (/Scan the QR code above/i.test(line)) return;
    process.stdout.write(`${line}\n`);
  });

  const m = scanText.match(/https?:\/\/localhost:(\d+)/) || scanText.match(/exp:\/\/[\d.]+:(\d+)/);
  const foundPort = m ? Number(m[1]) : null;
  const ready = /Waiting on|Web:|Metro.*(running|ready)|Bundled/.test(scanText);
  if (foundPort && (ready || foundPort !== 8081)) {
    clearTimeout(showWebQr.timer);
    showWebQr.timer = setTimeout(() => showWebQr(foundPort), 500);
  }
});

child.on('exit', (code) => {
  if (pending && !pending.includes('exp://')) process.stdout.write(pending);
  clearTimeout(showWebQr.timer);
  process.exit(code ?? 0);
});

child.on('error', (err) => {
  console.error('Failed to start Expo CLI:', err.message);
  process.exit(1);
});

['SIGINT', 'SIGTERM'].forEach((sig) => {
  process.on(sig, () => {
    if (!child.killed) child.kill(sig);
  });
});
