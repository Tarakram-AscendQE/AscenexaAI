/**
 * `npm run dev`: the website (Vite, http://localhost:5173) and the blog API (http://localhost:4000)
 * together, with prefixed output. Ctrl+C stops both. Vite forwards /api/ and /uploads/ to the API.
 */
import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const services = [
  { name: 'api', color: 36, args: ['run', 'dev', '-w', 'backend'] },
  { name: 'web', color: 32, args: ['run', 'dev', '-w', 'frontend'] },
];

const children = services.map(({ name, color, args }) => {
  const child = spawn(npm, args, { stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
  const tag = `\x1b[${color}m[${name}]\x1b[0m `;
  for (const stream of [child.stdout, child.stderr]) {
    let rest = '';
    stream.on('data', (chunk) => {
      const lines = (rest + chunk.toString()).split('\n');
      rest = lines.pop() ?? '';
      for (const line of lines) process.stdout.write(tag + line + '\n');
    });
  }
  child.on('exit', (code) => {
    process.stdout.write(`${tag}stopped${code ? ` (exit code ${code})` : ''}\n`);
    stopAll(code ?? 0);
  });
  return child;
});

let stopping = false;
function stopAll(code) {
  if (stopping) return;
  stopping = true;
  for (const c of children) if (c.exitCode === null) c.kill('SIGTERM');
  setTimeout(() => process.exit(code), 500);
}
process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));
