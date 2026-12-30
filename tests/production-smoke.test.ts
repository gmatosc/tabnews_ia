import { Buffer } from 'node:buffer';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer } from 'node:net';
import process from 'node:process';
import { join } from 'node:path';
import { clearTimeout, setTimeout } from 'node:timers';
import { afterAll, beforeAll, expect, it } from 'vitest';

interface StatusResponse {
  currentDateTime: string;
  database: {
    version: string;
    maxConnections: number;
    openConnections: number;
  };
}

const host = '127.0.0.1';
const startupTimeoutMs = 60_000;
const pollIntervalMs = 250;

let server: ChildProcess | undefined;
let baseUrl: string;
let serverOutput = '';
let serverStartError: Error | undefined;

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function loadServerEnvironment() {
  process.loadEnvFile(join(process.cwd(), '.env.development'));
  return { ...process.env };
}

async function findAvailablePort(): Promise<number> {
  const probe = createServer();

  return new Promise((resolve, reject) => {
    probe.once('error', reject);
    probe.listen(0, host, () => {
      const address = probe.address();

      if (!address || typeof address === 'string') {
        probe.close();
        reject(new Error('Could not determine an available port.'));
        return;
      }

      probe.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(address.port);
      });
    });
  });
}

async function waitForServer(): Promise<void> {
  const deadline = Date.now() + startupTimeoutMs;
  let lastError = 'The server did not return HTTP 200.';

  while (Date.now() < deadline) {
    if (serverStartError) {
      throw serverStartError;
    }

    if (server?.exitCode !== null || server?.signalCode !== null) {
      throw new Error(`The Next.js server exited early.\n${serverOutput}`);
    }

    try {
      const response = await globalThis.fetch(baseUrl, {
        signal: globalThis.AbortSignal.timeout(2_000),
      });

      if (response.status === 200) {
        return;
      }

      lastError = `The home page returned HTTP ${response.status}.`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }

    await delay(pollIntervalMs);
  }

  throw new Error(
    `The Next.js server did not become ready: ${lastError}\n${serverOutput}`
  );
}

async function stopServer(): Promise<void> {
  const child = server;

  if (!child || child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  await new Promise<void>((resolve) => {
    const timeout = setTimeout(() => {
      child.kill('SIGKILL');
      resolve();
    }, 5_000);

    child.once('exit', () => {
      clearTimeout(timeout);
      resolve();
    });

    child.kill('SIGTERM');
  });
}

beforeAll(async () => {
  const serverEnv = loadServerEnvironment();
  const port = await findAvailablePort();
  baseUrl = `http://${host}:${port}`;

  server = spawn(
    process.execPath,
    [
      join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next'),
      'start',
      '--hostname',
      host,
      '--port',
      String(port),
    ],
    {
      cwd: process.cwd(),
      env: { ...process.env, ...serverEnv, NODE_ENV: 'production' },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    }
  );

  const captureOutput = (chunk: Buffer): void => {
    serverOutput = `${serverOutput}${chunk.toString()}`.slice(-4_000);
  };

  server.stdout?.on('data', captureOutput);
  server.stderr?.on('data', captureOutput);
  server.once('error', (error) => {
    serverStartError = error;
  });

  try {
    await waitForServer();
  } catch (error) {
    await stopServer();
    throw error;
  }
}, startupTimeoutMs + 10_000);

afterAll(async () => {
  await stopServer();
});

it('returns HTTP 200 and shows the home page heading', async () => {
  const response = await globalThis.fetch(baseUrl);
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toContain('<h1>Em Construção</h1>');
});

it('returns HTTP 404 for an address that does not exist', async () => {
  const response = await globalThis.fetch(
    `${baseUrl}/this-address-does-not-exist`
  );

  expect(response.status).toBe(404);
});

it('returns the current time and live PostgreSQL status', async () => {
  const response = await globalThis.fetch(`${baseUrl}/api/v1/status`);

  expect(response.status).toBe(200);

  const body = (await response.json()) as StatusResponse;
  const responseTime = Date.parse(body.currentDateTime);

  expect(Number.isNaN(responseTime)).toBe(false);
  expect(Math.abs(Date.now() - responseTime)).toBeLessThan(60_000);
  expect(body.database.version).toContain('PostgreSQL 19.0');
  expect(body.database.maxConnections).toBeGreaterThan(0);
  expect(body.database.openConnections).toBeGreaterThan(0);
});

it('reads the status endpoint without checking the response', async () => {
  const response = await globalThis.fetch(`${baseUrl}/api/v1/status`);
  const body = (await response.json()) as StatusResponse;

  expect(response.status).toBe(200);
  expect(body.database.version).toContain('PostgreSQL 19.0');
});
