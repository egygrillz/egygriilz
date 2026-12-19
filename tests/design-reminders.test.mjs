import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/order-design.js';
import '../assets/order-pricing.js';
import '../assets/laser-area.js';
import '../assets/calc-engine.js';
import worker from '../cloudflare-worker.js';

const D = globalThis.OrderDesign,
  E = globalThis.CalcEngine;
test('only reviewed details price the design; marks and unfinished layers cannot change a quote', () => {
  E.reset();
  const layer = {
    id: 'L',
    name: 'Top',
    mode: 'single',
    teeth: [11, 12],
    materials: { 11: 'silver', 12: 'silver' },
    details: { all: { engraving: 'Medium', accentType: 'CZ', setting: '4-Prong' } },
  };
  const state = { ink: [], gems: [], icedTeeth: [], groups: [], services: [] };
  const review = () => D.compile(layer, D.inspect(state, layer));
  const build = () => OrderPricing.build(state, E).order;
  assert.equal(build().lineCount, 0);
  state.groups = review().map((g) => ({ ...g, layerId: 'L' }));
  const base = build();
  assert.equal(base.teethTotal, 2);
  state.ink.push(
    { designId: 'L', tooth: 11, effect: 'enamel', colors: ['#aa0000', '#112233'] },
    { designId: 'L', tooth: 11, effect: 'laser', touchedTeeth: [11, 12] },
  );
  state.gems.push({
    designId: 'L',
    tooth: 12,
    kind: 'placed',
    stoneType: 'Natural diamond',
    customPrice: 999999,
    cut: 'pear',
    color: 'black',
    sizeMm: 2,
  });
  assert.deepEqual(build(), base); // even a forged raw stone price has no effect
  const next = review();
  assert.equal(next.length, 2);
  assert.equal(next[0].enamel, 'Multi-colour');
  assert.equal(next[1].enamel, 'None');
  assert.equal(next[1].engraving, 'Medium');
  assert.equal(next[1].pricedStones[0].stoneType, 'CZ');
  assert.equal(next[1].pricedStones[0].count, 1);
  state.groups = next.map((g) => ({ ...g, layerId: 'L' }));
  assert.ok(build().total > base.total);
  assert.equal(build().services.length, 1);
  state.ink = [];
  state.gems = [];
  const plain = review()[0];
  assert.equal(plain.enamel, 'None');
  assert.equal(plain.engraving, 'None');
  assert.deepEqual(plain.pricedStones, []);
});
test('enamel uses distinct visible colours; single vs mix, replacement fill and partial ice', () => {
  const layer = {
    id: 'p',
    name: 'Palette',
    mode: 'single',
    teeth: [11, 12, 13],
    materials: { 11: 'silver', 12: 'silver', 13: 'silver' },
    details: {},
  };
  const colors = ['#112233', '#445566', '#778899', '#abcdef', '#eeeedd'];
  const state = {
    ink: [],
    gems: [{ designId: 'p', kind: 'iced', tooth: 12, cut: 'round', sizeMm: 2 }],
    icedTeeth: [{ designId: 'p', tooth: 12, count: 91 }],
  };
  const fill = (tooth, colors) => state.ink.push({ designId: 'p', tooth, effect: 'enamel', colors });
  const spec = (t) => D.compile(layer, D.inspect(state, layer)).find((g) => g.teeth.includes(t));
  for (let n = 1; n <= 5; n++) {
    fill(11, colors.slice(0, n));
    assert.equal(
      spec(11).enamel,
      ['Single colour', 'Multi-colour', 'Master work', 'Master work', 'Master work'][n - 1],
    );
  }
  fill(11, ['#112233', '#112233']);
  assert.equal(spec(11).enamel, 'Single colour');
  fill(12, ['#445566']);
  assert.equal(spec(11).enamel, 'Multi-colour');
  assert.equal(spec(13).enamel, 'None');
  layer.mode = 'mix';
  layer.details = {
    12: { level: '4 Complex', plating: 'Black gold', diamondType: 'Lab-grown diamond', fullCustomPrice: 0 },
  };
  assert.equal(spec(11).enamel, 'Single colour');
  assert.equal(spec(11).stoneMode, 'none');
  assert.equal(spec(12).stoneMode, 'full');
  assert.equal(spec(12).fullCustomPrice, 0);
  assert.equal(spec(12).level, '4 Complex');
});
const doc = (fields) => ({
  document: {
    name: 'projects/demo/databases/(default)/documents/appointments/example',
    fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, { stringValue: v }])),
  },
});
const manual = (headers = {}, method = 'POST') =>
  new Request('https://studio.invalid/api/remind', {
    method,
    headers: { Origin: 'https://egygrillz.com', ...headers },
  });
function backend(rows = [], overrides = {}) {
  const calls = [],
    messages = [],
    dates = [],
    tokens = [];
  const env = {
    FIREBASE_API_KEY: 'fixture',
    STAFF_EMAIL: 'admin@example.test',
    STAFF_PASSWORD: 'fixture',
    TELEGRAM_BOT_TOKEN: 'fixture',
    TELEGRAM_CHAT_ID: 'studio',
    ...overrides,
    fetchImpl: async (url, opts = {}) => {
      calls.push(String(url));
      if (url.includes('signInWithPassword')) return Response.json({ idToken: 'cron-user' });
      if (url.includes(':runQuery')) {
        const q = JSON.parse(opts.body).structuredQuery;
        assert.equal(q.from[0].collectionId, 'appointments');
        dates.push(q.where.fieldFilter.value.stringValue);
        tokens.push(opts.headers.Authorization);
        if (opts.headers.Authorization === 'Bearer denied') return new Response('', { status: 403 });
        return Response.json(rows);
      }
      if (url.endsWith('/getWebhookInfo'))
        return Response.json({ ok: true, result: { url: 'https://studio.invalid/hook' } });
      if (url.endsWith('/sendMessage')) {
        const body = JSON.parse(opts.body);
        assert.equal(body.chat_id, 'studio');
        assert.ok(body.text.length <= 4096);
        messages.push(body.text);
        return Response.json({ ok: true });
      }
      throw Error('Unexpected test request');
    },
  };
  return { calls, messages, dates, tokens, env };
}
test('Cairo noon based on scheduled time in winter and summer; no false empty on a missed/late poll', async () => {
  for (const [at, expected] of [
    ['2026-12-31T10:00:00Z', '2027-01-01'],
    ['2026-06-22T09:00:00Z', '2026-06-23'],
  ]) {
    const b = backend();
    let registered;
    const out = await worker.scheduled({ scheduledTime: Date.parse(at) }, b.env, {
      waitUntil: (p) => (registered = p),
    });
    assert.equal((await registered).digest.ok, true);
    assert.equal(out.digest.date, expected);
    assert.deepEqual(b.dates, [expected]);
    assert.deepEqual(b.tokens, ['Bearer cron-user']);
    assert.match(b.messages[0], /No appointments/);
  }
  const b = backend();
  const out = await worker.scheduled({ scheduledTime: Date.parse('2026-06-22T10:00:00Z') }, b.env);
  assert.equal(out.digest.skipped, true);
  assert.equal(b.messages.length, 0);
  assert.deepEqual(b.dates, []);
});
test('manual Telegram uses Firestore as caller, not server credentials; no reads/sends for anonymous GET or POST', async () => {
  const b = backend([
    doc({ name: 'Evening', time: '08:00 PM' }),
    doc({ name: 'Cancelled', status: 'cancelled' }),
    doc({ name: 'Morning', time: '09:00 AM' }),
  ]);
  assert.equal((await worker.fetch(manual({}, 'GET'), b.env)).status, 405);
  assert.equal((await worker.fetch(manual(), b.env)).status, 401);
  assert.equal(b.calls.length, 0);
  const bad = await worker.fetch(manual({ Authorization: 'Bearer denied' }), b.env);
  assert.equal(bad.status, 403);
  assert.deepEqual(b.tokens, ['Bearer denied']);
  assert.equal(b.messages.length, 0);
  const res = await worker.fetch(manual({ Authorization: 'Bearer owner' }), b.env);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'https://egygrillz.com');
  const d = await res.json();
  assert.equal(d.found, 2);
  assert.equal(d.ok, true);
  assert.ok(!JSON.stringify(d).includes('Morning'));
  assert.equal(b.tokens.at(-1), 'Bearer owner');
  assert.match(b.messages[0], /Morning[\s\S]*Evening/);
  assert.doesNotMatch(b.messages[0], /Cancelled/);
  assert.ok(!b.calls.some((url) => url.includes('signInWithPassword')));
});
test('long digests split; a failed part, missing bindings or malformed Firestore data never report delivery', async () => {
  const b = backend(
    Array.from({ length: 80 }, (_, i) => doc({ name: 'Synthetic ' + i, service: 's'.repeat(150) })),
    { CRON_SECRET: 'op' },
  );
  const base = b.env.fetchImpl;
  b.env.fetchImpl = async (url, o) =>
    url.endsWith('/sendMessage') && b.messages.length === 1
      ? Response.json({ ok: false, error_code: 429 }, { status: 429 })
      : base(url, o);
  const r = await worker.fetch(manual({ 'X-Cron-Key': 'op' }), b.env);
  assert.equal(r.status, 502);
  const d = await r.json();
  assert.equal(d.error, 'telegram-429');
  assert.equal(d.sent, 1);
  assert.ok(d.parts > 1);
  b.env.fetchImpl = base;
  const retry = await (await worker.fetch(manual({ 'X-Cron-Key': 'op' }), b.env)).json();
  assert.equal(retry.sent, retry.parts);
  assert.ok(retry.ok);
  assert.match(b.messages.at(-1), /Synthetic 79/);
  b.env.TELEGRAM_CHAT_ID = '';
  const cfg = await (await worker.fetch(manual({ Authorization: 'Bearer owner' }), b.env)).json();
  assert.equal(cfg.error, 'telegram-not-configured');
  b.env.fetchImpl = async () => new Response('not a JSON array');
  const broken = await (await worker.fetch(manual({ Authorization: 'Bearer owner' }), b.env)).json();
  assert.equal(broken.ok, false);
  assert.equal(broken.error, 'invalid-query-response');
  const noLogin = backend([], { STAFF_PASSWORD: '', CRON_SECRET: 'op' });
  assert.equal(
    (await (await worker.fetch(manual({ 'X-Cron-Key': 'op' }), noLogin.env)).json()).error,
    'staff-login-required',
  );
  assert.equal(noLogin.calls.length, 0);
});
test('booking notification honours Turnstile and records Telegram acknowledgement separately from booking', async () => {
  const b = backend();
  const env = { ...b.env, TURNSTILE_SECRET: 'fixture' };
  const f = env.fetchImpl;
  env.fetchImpl = (url, o) =>
    url.includes('siteverify') ? Response.json({ success: o.body.get('response') === 'passed' }) : f(url, o);
  const notify = async (token) =>
    worker.fetch(
      new Request('https://studio.invalid/api/notify', {
        method: 'POST',
        body: JSON.stringify({
          type: 'booking',
          turnstile: token,
          data: { name: 'Synthetic booking', phone: '01000000000', date: '2027-01-01' },
        }),
      }),
      env,
    );
  assert.equal((await notify('')).status, 403);
  assert.equal(b.messages.length, 0);
  const d = await (await notify('passed')).json();
  assert.equal(d.channels.find((x) => x.c === 'telegram')?.ok, true);
  assert.match(b.messages[0], /NEW BOOKING/);
});
test('a broken scheduled delivery fails the cron, and polling encodes Telegram allowed_updates as JSON', async () => {
  const b = backend([], { TELEGRAM_CHAT_ID: '' });
  const base = b.env.fetchImpl;
  let polls = 0;
  b.env.fetchImpl = (url, o) => {
    if (url.endsWith('/getWebhookInfo')) return Response.json({ ok: true, result: { url: '' } });
    if (url.includes('/getUpdates?')) {
      polls++;
      assert.deepEqual(JSON.parse(new URL(url).searchParams.get('allowed_updates')), [
        'message',
        'edited_message',
        'callback_query',
      ]);
      return Response.json({ ok: true, result: [] });
    }
    return base(url, o);
  };
  await assert.rejects(
    worker.scheduled({ scheduledTime: Date.parse('2026-02-22T10:00:00Z') }, b.env),
    /telegram-not-configured/,
  );
  assert.equal(polls, 1);
});
test('the dashboard never uses the server mould cache or falls back to staff credentials on denial', async () => {
  const b = backend();
  const u = 'https://studio.invalid/api/moulds/orders';
  let reads = 0;
  b.env.MOULDS_KEY = 'operator';
  b.env.fetchImpl = async (url, o) => {
    if (url.includes('signInWithPassword')) return Response.json({ idToken: 'cron-user' });
    if (url.includes(':runQuery')) {
      reads++;
      return o.headers.Authorization === 'Bearer denied'
        ? new Response('', { status: 403 })
        : Response.json([doc({ name: 'Synthetic private fixture', createdAt: '2027-01-01' })]);
    }
    throw Error('Unexpected request');
  };
  assert.equal(
    (await worker.fetch(new Request(u, { headers: { 'X-Moulds-Key': 'operator' } }), b.env)).status,
    200,
  );
  assert.equal(
    (await worker.fetch(new Request(u, { headers: { Authorization: 'Bearer denied' } }), b.env)).status,
    403,
  );
  assert.equal(reads, 2);
  delete b.env.MOULDS_KEY;
  assert.equal((await worker.fetch(new Request(u), b.env)).status, 401);
});
test('cron refreshes an old staff ID token after email verification without changing caller authorization', async () => {
  const b = backend([], { STAFF_EMAIL: 'fresh-identity@example.test', CRON_SECRET: 'op' }),
    f = b.env.fetchImpl;
  let logins = 0;
  const seen = [];
  b.env.fetchImpl = (url, o) => {
    if (url.includes('signInWithPassword'))
      return Response.json({ idToken: ++logins === 1 ? 'before-verify' : 'after-verify' });
    if (url.includes(':runQuery')) {
      seen.push(o.headers.Authorization);
      if (seen.length === 1) return new Response('', { status: 403 });
    }
    return f(url, o);
  };
  const r = await worker.fetch(manual({ 'X-Cron-Key': 'op' }), b.env);
  assert.equal((await r.json()).ok, true);
  assert.equal(logins, 2);
  assert.deepEqual(seen, ['Bearer before-verify', 'Bearer after-verify']);
});

test('studio heads-up uses Cairo appointment time, durable claims, reschedules and bounded retry; no client emails', async () => {
  const at = Date.parse('2031-01-04T21:31:00Z'); // 23:31 in Cairo: next hour spans midnight
  const rows = new Map(),
    sent = [],
    attempts = [],
    b = backend(),
    base = b.env.fetchImpl;
  function put(id, date, time, status = 'confirmed') {
    const doc0 = doc({ name: id, date, time, status, service: 'Fitting' }).document;
    doc0.name = doc0.name.replace('example', id);
    doc0.updateTime = 'rev1';
    rows.set(id, doc0);
  }
  put('today', '2031-01-04', '11:45 PM');
  put('tomorrow', '2031-01-05', '00:20');
  put('past', '2031-01-04', '10:30 PM');
  put('later', '2031-01-05', '03:00');
  put('gone', '2031-01-04', '11:55 PM', 'cancelled');
  put('bad', '2031-01-05', 'n/a');
  const f = (b.env.fetchImpl = async (url, o = {}) => {
    if (url.includes(':runQuery')) {
      const req = JSON.parse(o.body).structuredQuery;
      const day = req.where.fieldFilter.value.stringValue;
      assert.ok(!req.select.fields.some((f) => f.fieldPath === 'notes'));
      assert.ok(req.select.fields.some((f) => f.fieldPath === 'email'));
      assert.ok(req.select.fields.some((f) => f.fieldPath === 'phone'));
      assert.equal(o.headers.Authorization, 'Bearer cron-user');
      return Response.json(
        [...rows.values()].filter((d) => d.fields.date.stringValue === day).map((document) => ({ document })),
      );
    }
    if (o.method === 'PATCH') {
      const u = new URL(url),
        d = rows.get(u.pathname.split('/').pop());
      assert.equal(u.searchParams.get('updateMask.fieldPaths'), 'studioTelegramNotice');
      if (u.searchParams.get('currentDocument.updateTime') !== d.updateTime)
        return Response.json({ error: { status: 'FAILED_PRECONDITION' } }, { status: 400 });
      Object.assign(d.fields, JSON.parse(o.body).fields);
      d.updateTime += 'x';
      return Response.json({ updateTime: d.updateTime });
    }
    if (url.endsWith('/sendMessage')) {
      const msg = JSON.parse(o.body);
      assert.equal(msg.chat_id, 'studio');
      attempts.push(msg.text);
      if (msg.text.endsWith('broken · Fitting') && attempts.filter((x) => x.includes('broken')).length === 1)
        return Response.json({ ok: false, error_code: 429 }, { status: 429 });
      sent.push(msg.text);
      return Response.json({ ok: true });
    }
    return base(url, o);
  });
  const tick = (t = at) => worker.scheduled({ scheduledTime: t }, b.env);
  await Promise.all([tick(), tick()]);
  assert.equal(sent.length, 2);
  assert.ok(sent.some((x) => x.includes('in 49 min') && x.includes('tomorrow')));
  await tick(at + 300000);
  assert.equal(sent.length, 2); // fresh invocation, same slot
  rows.get('tomorrow').fields.time.stringValue = '00:30';
  rows.get('tomorrow').updateTime += 'x';
  await tick(at + 300000);
  assert.equal(sent.length, 3);
  assert.match(sent.at(-1), /00:30/);
  put('broken', '2031-01-05', '12:18 AM');
  await assert.rejects(tick(at + 600000), /telegram-429/);
  await tick(at + 900000);
  assert.equal(sent.filter((x) => x.includes('broken')).length, 1);
  assert.ok(!sent.some((x) => /later|gone|past|bad/.test(x)));
  b.env.APPOINTMENT_LEAD_MINUTES = '15';
  put('near', '2031-06-04', '12:15 PM');
  put('far', '2031-06-04', '12:30 PM');
  await tick(Date.parse('2031-06-04T09:01:00Z'));
  assert.match(sent.at(-1), /in 14 min[\s\S]*near/);
  assert.ok(!sent.some((x) => x.includes('far')));
});

test('plain-language bot keeps its fixed-command behavior without invoking paid AI services', async () => {
  const calls = [];
  const env = {
    TELEGRAM_BOT_TOKEN: 'fixture', TELEGRAM_CHAT_ID: 'owner-chat', TELEGRAM_WEBHOOK_SECRET: 'hook-secret',
    AI: { run: async () => { throw Error('AI should not be invoked'); } },
    fetchImpl: async (url, options = {}) => {
      calls.push({ url: String(url), options });
      if (String(url).endsWith('/sendMessage')) return Response.json({ ok: true, result: { message_id: 1 } });
      throw Error('Unexpected request ' + url);
    },
  };
  const response = await worker.fetch(new Request('https://studio.invalid/api/telegram', {
    method: 'POST',
    headers: { 'X-Telegram-Bot-Api-Secret-Token': 'hook-secret', 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: { text: 'write me a caption', chat: { id: 'owner-chat' } } }),
  }), env);
  assert.equal(response.status, 200);
  assert.match(JSON.parse(calls[0].options.body).text, /I do not know/);
});

test('near appointment sends free owner Telegram reminder only and suppresses duplicate sends', async () => {
  const date = '2031-01-04';
  const row = doc({
    name: 'Reminder Client', email: 'client@example.test', phone: '+201000000000',
    service: 'Studio fitting', date, time: '12:00 PM', status: 'confirmed',
  }).document;
  row.updateTime = 'revision-1';
  const sentTelegram = [], externalRequests = [], patches = [];
  let updateN = 1;
  const env = {
    FIREBASE_API_KEY: 'fixture', STAFF_EMAIL: 'owner@example.test', STAFF_PASSWORD: 'password',
    TELEGRAM_BOT_TOKEN: 'fixture', TELEGRAM_CHAT_ID: 'owner-chat', APPOINTMENT_LEAD_MINUTES: '60',
    fetchImpl: async (url, options = {}) => {
      const u = String(url);
      if (u.includes('signInWithPassword')) return Response.json({ idToken: 'staff-token' });
      if (u.endsWith('/getWebhookInfo')) return Response.json({ ok: true, result: { url: '' } });
      if (u.includes('/getUpdates?')) return Response.json({ ok: true, result: [] });
      if (u.includes(':runQuery')) return Response.json([{ document: row }]);
      if (options.method === 'PATCH') {
        const field = new URL(u).searchParams.get('updateMask.fieldPaths');
        patches.push(field);
        Object.assign(row.fields, JSON.parse(options.body).fields);
        row.updateTime = 'revision-' + (++updateN);
        return Response.json({ updateTime: row.updateTime });
      }
      if (u.endsWith('/sendMessage')) {
        const payload = JSON.parse(options.body); sentTelegram.push(payload.text);
        return Response.json({ ok: true, result: { message_id: sentTelegram.length } });
      }
      externalRequests.push(u);
      throw Error('unexpected paid-channel request ' + u);
    },
  };
  const tick = (scheduledTime) => worker.scheduled({ scheduledTime: Date.parse(scheduledTime) }, env);
  let out = await tick('2031-01-04T09:01:00Z');
  assert.equal(out.upcoming.ok, true);
  assert.equal(out.upcoming.sent, 1);
  assert.equal(sentTelegram.length, 1);
  assert.match(sentTelegram[0], /Reminder Client/);
  assert.deepEqual(patches, ['studioTelegramNotice', 'studioTelegramNotice']);
  assert.deepEqual(externalRequests, []);

  out = await tick('2031-01-04T09:06:00Z');
  assert.equal(out.upcoming.ok, true);
  assert.equal(sentTelegram.length, 1, 'repeated scans must not duplicate owner notices');
  assert.deepEqual(externalRequests, []);
});
