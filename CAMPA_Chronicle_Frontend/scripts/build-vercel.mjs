import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';

const apiUrl = process.env.CHRONICLE_API_URL?.replace(/\/+$/, '');
if (!apiUrl || !/^https:\/\//i.test(apiUrl) || !apiUrl.endsWith('/api')) {
  throw new Error('Set CHRONICLE_API_URL to the Railway API URL ending in /api.');
}

const environmentPath = new URL('../src/environments/environment.vercel.ts', import.meta.url);
writeFileSync(
  environmentPath,
  `export const environment = { production: true, apiUrl: ${JSON.stringify(apiUrl)} };\n`,
);

try {
  const result = spawnSync('npx', ['ng', 'build', '--configuration', 'production,vercel'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = result.status ?? 1;
} finally {
  rmSync(environmentPath, { force: true });
}
