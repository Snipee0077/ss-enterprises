import { spawn } from 'node:child_process';
import path from 'node:path';

const tsxCli = path.resolve(process.cwd(), 'node_modules/tsx/dist/cli.mjs');
const viteCli = path.resolve(process.cwd(), 'node_modules/vite/bin/vite.js');

const api = spawn(process.execPath, [tsxCli, 'watch', 'server/index.ts'], {
  stdio: 'inherit',
  env: { ...process.env, API_PORT: process.env.API_PORT || '3001' },
});

const vite = spawn(process.execPath, [viteCli, '--port', '3000', '--host'], {
  stdio: 'inherit',
});

function shutdown() {
  api.kill();
  vite.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
api.on('exit', (code) => {
  if (code && code !== 0) process.exit(code);
});
vite.on('exit', (code) => {
  if (code && code !== 0) process.exit(code);
});
