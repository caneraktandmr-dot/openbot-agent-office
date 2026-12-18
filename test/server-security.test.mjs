// Local API hardening tests: origin/host checks, crash safety, SSRF guard, auto-retry consent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OFFICE = path.join(ROOT, 'plugin', 'office');
const PORT = 4792;

function request(method, urlPath, { headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: PORT, method, path: urlPath, headers }, (res) => {
      let text = '';
      res.on('data', (c) => (text += c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, text }));
    });
    req.on('error', reject);
    if (body !== undefined) req.write(body);
    req.end();
  });
}

test('local API rejects cross-origin, spoofed hosts, crashes and unapproved SSRF/auto-retry', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ao-sec-'));
  const project = path.join(tmp, 'project');
  const premium = path.join(tmp, 'premium');
  fs.mkdirSync(project, { recursive: true });
  fs.mkdirSync(path.join(premium, 'models'), { recursive: true });
  fs.writeFileSync(path.join(project, '.agent-office.json'), JSON.stringify({ docker: false }));
  fs.writeFileSync(path.join(premium, 'models', 'manifest.json'), '{}');
  const env = {
    ...process.env, TMPDIR: tmp, TEMP: tmp, TMP: tmp, AGENT_OFFICE_PORT: String(PORT),
    AGENT_OFFICE_AUTOSTART: '0', AGENT_OFFICE_PROJECT: project, AGENT_OFFICE_PREMIUM_DIR: premium,
  };
  const server = spawn(process.execPath, [path.join(OFFICE, 'server.mjs')], { cwd: project, env, stdio: 'ignore' });
  t.after(async () => {
    try { server.kill(); } catch {}
    await Promise.race([new Promise((r) => server.once('exit', r)), new Promise((r) => setTimeout(r, 1500))]);
    try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 12, retryDelay: 100 }); } catch {}
  });

  let up = false;
  for (let i = 0; i < 60; i++) {
    try { if ((await request('GET', '/health')).status === 200) { up = true; break; } } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.equal(up, true, 'server should start');

  // Local tools (hooks, bridge, curl) send no Origin and keep working.
  const health = await request('GET', '/health');
  assert.equal(health.status, 200);
  assert.equal(JSON.parse(health.text).ok, true);

  // A web page on another origin cannot read or change anything.
  for (const [method, p] of [['GET', '/team'], ['GET', '/openbot/history?limit=1'], ['GET', '/events'], ['POST', '/openbot/ask'], ['POST', '/swarm/run'], ['POST', '/bridge/service'], ['POST', '/webhook'], ['POST', '/event']]) {
    const r = await request(method, p, { headers: { origin: 'https://evil.example', 'content-type': 'application/json' }, body: method === 'POST' ? '{}' : undefined });
    assert.equal(r.status, 403, `${method} ${p} from evil origin must be 403`);
    assert.equal(r.headers['access-control-allow-origin'], undefined, `${p} must not grant CORS`);
  }

  const evilOptions = await request('OPTIONS', '/event', { headers: { origin: 'https://evil.example', 'access-control-request-method': 'POST' } });
  assert.equal(evilOptions.status, 403);
  assert.equal(evilOptions.headers['access-control-allow-origin'], undefined);

  const localOptions = await request('OPTIONS', '/event', { headers: { origin: 'http://localhost:5173', 'access-control-request-method': 'POST' } });
  assert.equal(localOptions.status, 204);
  assert.equal(localOptions.headers['access-control-allow-origin'], 'http://localhost:5173');

  // DNS-rebinding style request with a foreign Host header is rejected.
  const badHost = await request('GET', '/health', { headers: { host: 'evil.example:4777' } });
  assert.equal(badHost.status, 403);

  // Malformed percent-encoding returns 400 and does not kill the server.
  const malformed = await request('GET', '/%E0%A4%A');
  assert.equal(malformed.status, 400);
  assert.equal((await request('GET', '/health')).status, 200, 'server must stay alive after a bad URL');

  // SSRF guard: loopback targets are refused before any fetch.
  const ssrf = await request('POST', '/swarm/blueprint', { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: 'http://127.0.0.1:9/' }) });
  assert.equal(ssrf.status, 400);
  assert.match(ssrf.text, /izin verilmez/i);

  // Auto-retry sending messages to agents needs explicit consent.
  const controlFile = path.join(project, '.bridge-control.json');
  const r1 = await request('POST', '/bridge/control', { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ autoRetryMax: 2 }) });
  assert.equal(r1.status, 200);
  assert.deepEqual({ autoRetry: JSON.parse(r1.text).control.autoRetry, max: JSON.parse(r1.text).control.autoRetryMax }, { autoRetry: false, max: 0 });
  const r2 = await request('POST', '/bridge/control', { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ autoRetryMax: 2, autoRetry: true }) });
  assert.equal(r2.status, 200);
  assert.deepEqual({ autoRetry: JSON.parse(r2.text).control.autoRetry, max: JSON.parse(r2.text).control.autoRetryMax }, { autoRetry: true, max: 2 });
  assert.equal(JSON.parse(fs.readFileSync(controlFile, 'utf8')).autoRetry, true);
});
