import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

function listen(server) {
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));
}

function close(server) {
  return new Promise(resolve => server.close(resolve));
}

test('proxy preserves API request and application JWT without forwarding caller IAM', async () => {
  const backend = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      method: req.method,
      url: req.url,
      authorization: req.headers.authorization ?? null,
      serverlessAuthorization: req.headers['x-serverless-authorization'] ?? null,
      body,
    }));
  });
  const backendPort = await listen(backend);

  const portReservation = createServer();
  const proxyPort = await listen(portReservation);
  await close(portReservation);

  const proxy = spawn(process.execPath, [fileURLToPath(new URL('./proxy.mjs', import.meta.url))], {
    env: {
      ...process.env,
      BACKEND_URL: `http://127.0.0.1:${backendPort}`,
      BACKEND_AUTH: 'none',
      PROXY_PORT: String(proxyPort),
    },
    stdio: 'ignore',
  });

  try {
    const proxyUrl = `http://127.0.0.1:${proxyPort}`;
    let ready = false;
    for (let attempt = 0; attempt < 50; attempt++) {
      try {
        ready = (await fetch(`${proxyUrl}/health`)).ok;
      } catch {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      if (ready) break;
    }
    assert.equal(ready, true, 'proxy did not start');

    const response = await fetch(`${proxyUrl}/api/auth/login/?source=test`, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer application-jwt',
        'X-Serverless-Authorization': 'Bearer caller-token',
        'Content-Type': 'application/json',
      },
      body: '{"username":"example"}',
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      method: 'POST',
      url: '/api/auth/login/?source=test',
      authorization: 'Bearer application-jwt',
      serverlessAuthorization: null,
      body: '{"username":"example"}',
    });
    assert.equal((await fetch(`${proxyUrl}/outside-api`)).status, 404);
  } finally {
    proxy.kill();
    await close(backend);
  }
});
