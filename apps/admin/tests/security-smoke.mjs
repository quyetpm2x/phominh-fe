/* eslint-env node, es2022 */
// Integration smoke: Next.js BFF + fake upstream; không kết nối backend/database thật.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const directory = fileURLToPath(new URL('../', import.meta.url));
const listen = (server) =>
  new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));
const token = 'smoke-token-never-real';
const upstream = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  if (req.url === '/api/admin/auth/sessions' && req.method === 'POST') {
    res.end(
      JSON.stringify({ data: { accessToken: token, admin: { id: 'audit', name: 'Audit' } } }),
    );
  } else if (req.headers.authorization === `Bearer ${token}`) {
    res.end(JSON.stringify({ data: { id: 'audit', ok: true } }));
  } else {
    res.statusCode = 401;
    res.end(JSON.stringify({ message: 'Unauthorized' }));
  }
});
const upstreamPort = await listen(upstream);
const reservation = createServer();
const port = await listen(reservation);
await new Promise((resolve) => reservation.close(resolve));
const origin = `http://127.0.0.1:${port}`;
const child = spawn(
  process.execPath,
  [require.resolve('next/dist/bin/next'), 'dev', '--hostname', '127.0.0.1', '--port', String(port)],
  {
    cwd: directory,
    env: {
      ...process.env,
      NEXT_TELEMETRY_DISABLED: '1',
      BACKEND_API_URL: `http://127.0.0.1:${upstreamPort}`,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  },
);
let logs = '';
child.stdout.on('data', (data) => {
  logs += data.toString();
});
child.stderr.on('data', (data) => {
  logs += data.toString();
});
try {
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    try {
      const r = await fetch(`${origin}/api/admin/me`);
      if (r.status === 401) {
        ready = true;
        break;
      }
    } catch {
      /* Đợi Next sẵn sàng. */
    }
    if (child.exitCode !== null) throw new Error(logs);
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  assert.ok(ready, logs);
  const call = (path, options = {}) => fetch(origin + path, { ...options, redirect: 'manual' });
  assert.equal(
    (
      await call('/api/auth/session', {
        method: 'POST',
        headers: { Origin: 'https://evil.test' },
        body: '{}',
      })
    ).status,
    403,
  );
  const login = await call('/api/auth/session', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: '{}',
  });
  assert.equal(login.status, 200);
  assert.ok(!(await login.text()).includes(token));
  const cookie = login.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=strict/i);
  const session = cookie.split(';')[0];
  if (process.argv.includes('--loading')) {
    const routes = [
      '/login',
      '/',
      '/posts',
      '/users/c1',
      '/users/c8',
      '/payments',
      '/analytics/g1',
      '/analytics/g2',
      '/analytics/g3',
      '/analytics/g4',
      '/admin-accounts/security',
      '/broadcast',
      '/system-config',
    ];
    for (const route of routes) {
      const page = await call(route, { headers: { Cookie: session } });
      assert.equal(page.status, 200, `Page ${route} failed to render`);
      const html = await page.text();
      assert.match(html, /Đang tải dữ liệu/, `Page ${route} missing initial loading state`);
      process.stdout.write(`PASS loading page: ${route}\n`);
    }
  }

  if (process.argv.includes('--admin-sync')) {
    const routes = ['/admin-accounts', '/admin-accounts/action-log', '/reports/b1', '/reports/b2', '/reports/b6', '/users/c4', '/users/c5', '/users/c7', '/users/c9', '/content-ops/e1', '/content-ops/e2', '/content-ops/e4', '/legal/f1', '/legal/f2', '/legal/f3', '/analytics/g5', '/analytics/g7', '/analytics/g8', '/analytics/product', '/user-activity', '/marketing-leads', '/leaderboard-snapshots'];
    for (const route of routes) {
      const page = await call(route, { headers: { Cookie: session } });
      assert.equal(page.status, 200, `Page ${route} failed to render`);
      const html = await page.text();
      assert.ok(!html.includes('href="/reports/b4"'));
      assert.ok(!html.includes('href="/users/c3"'));
      assert.ok(!html.includes('href="/content-ops/e3"'));
      process.stdout.write(`PASS admin page: ${route}\n`);
    }
    for (const [path, destination] of [['/reports/b4', '/reports/b2'], ['/users/c3', '/users/c4'], ['/content-ops/e3', '/content-ops/e2']]) {
      const page = await call(path, { headers: { Cookie: session } });
      const html = await page.text();
      // Next may stream a redirect in HTML after flushing the dashboard layout.
      assert.ok([307, 308].includes(page.status) ? page.headers.get('location')?.endsWith(destination) : html.includes(`NEXT_REDIRECT;replace;${destination};307;`), `Retired route ${path} did not redirect`);
    }
    for (const path of ['/api/admin/post-topics', '/api/admin/payout-capabilities', '/api/admin/posts?page=1&topic=tin-xom&displayMode=nickname']) {
      assert.equal((await call(path, { headers: { Cookie: session } })).status, 200);
    }
  }

  assert.equal((await call('/api/admin/me', { headers: { Cookie: session } })).status, 200);
  assert.equal(
    (await call('/api/admin/me', { headers: { Cookie: 'admin_access_token=forged' } })).status,
    401,
  );
  assert.equal(
    (
      await call('/api/admin/test', {
        method: 'POST',
        headers: { Cookie: session, Origin: 'https://evil.test' },
        body: '{}',
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await call('/api/admin/test', {
        method: 'POST',
        headers: { Cookie: session, Origin: origin },
        body: '{}',
      })
    ).status,
    200,
  );
  const forgedPage = await call('/audit-no-such-page', {
    headers: { Cookie: 'admin_access_token=forged' },
  });
  assert.ok([302, 307].includes(forgedPage.status));
  assert.match(forgedPage.headers.get('location'), /\/login$/);
  const logout = await call('/api/auth/session', {
    method: 'DELETE',
    headers: { Origin: origin, Cookie: session },
  });
  assert.equal(logout.status, 204);
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/i);
  process.stdout.write(
    'PASS: BFF hides JWT, HttpOnly/SameSite, CSRF, proxy auth, forged session redirect, logout.\n',
  );
} finally {
  child.kill('SIGTERM');
  await new Promise((resolve) => child.once('exit', resolve));
  await new Promise((resolve) => upstream.close(resolve));
}
