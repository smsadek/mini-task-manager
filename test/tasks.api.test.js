const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');

let app;
let server;
let baseUrl;
let dbPath;
let db;

test.before(() => {
  dbPath = path.join(os.tmpdir(), `mini-task-manager-test-${Date.now()}.db`);
  process.env.DB_PATH = dbPath;

  delete require.cache[require.resolve('../db')];
  delete require.cache[require.resolve('../routes/tasks')];
  delete require.cache[require.resolve('../server')];

  app = require('../server');
  db = require('../db');

  return new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://localhost:${port}/api/tasks`;
      resolve();
    });
  });
});

test.after(() => {
  server.close();
  db.close();
  fs.rmSync(dbPath, { force: true });
});

test('POST /api/tasks with a valid title creates a task', async () => {
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Write tests', description: 'for the API' }),
  });

  assert.strictEqual(res.status, 201);
  const task = await res.json();
  assert.ok(task.id);
  assert.strictEqual(task.title, 'Write tests');
  assert.strictEqual(task.status, 'New');
  assert.ok(task.createdAt);
});

test('POST /api/tasks with a blank title returns 400 and creates nothing', async () => {
  const before = await (await fetch(baseUrl)).json();

  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '   ' }),
  });

  assert.strictEqual(res.status, 400);

  const after = await (await fetch(baseUrl)).json();
  assert.strictEqual(after.length, before.length);
});

test('POST /api/tasks with no title field returns 400 and creates nothing', async () => {
  const before = await (await fetch(baseUrl)).json();

  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description: 'no title at all' }),
  });

  assert.strictEqual(res.status, 400);
  const body = await res.json();
  assert.strictEqual(body.error, 'title is required');

  const after = await (await fetch(baseUrl)).json();
  assert.strictEqual(after.length, before.length);
});

test('POST /api/tasks with description omitted defaults to an empty string', async () => {
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'No description here' }),
  });

  assert.strictEqual(res.status, 201);
  const task = await res.json();
  assert.strictEqual(task.description, '');
});

test('POST /api/tasks with malformed JSON returns 400', async () => {
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ "title": "unterminated',
  });

  assert.strictEqual(res.status, 400);
  const body = await res.json();
  assert.strictEqual(body.error, 'invalid JSON');
});

test('GET /api/tasks on a fresh database returns an empty array', async () => {
  const freshDbPath = path.join(os.tmpdir(), `mini-task-manager-test-fresh-${Date.now()}.db`);
  process.env.DB_PATH = freshDbPath;

  delete require.cache[require.resolve('../db')];
  delete require.cache[require.resolve('../routes/tasks')];
  delete require.cache[require.resolve('../server')];

  const freshApp = require('../server');
  const freshDb = require('../db');

  await new Promise((resolve) => {
    const freshServer = freshApp.listen(0, async () => {
      const { port } = freshServer.address();
      const res = await fetch(`http://localhost:${port}/api/tasks`);
      assert.strictEqual(res.status, 200);
      const tasks = await res.json();
      assert.deepStrictEqual(tasks, []);
      freshServer.close(() => {
        freshDb.close();
        fs.rmSync(freshDbPath, { force: true });
        resolve();
      });
    });
  });

  // Restore DB_PATH for any test that runs after this one. Note: `server`
  // and `db` above (captured in test.before) are untouched by the
  // require.cache clearing in this test — Express already holds direct
  // object references from when it was set up, so baseUrl keeps working.
  process.env.DB_PATH = dbPath;
});

test('GET /api/tasks returns tasks newest first', async () => {
  const beforeIds = (await (await fetch(baseUrl)).json()).map((t) => t.id);

  await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Ordering task A' }),
  });
  await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Ordering task B' }),
  });

  const tasks = await (await fetch(baseUrl)).json();
  const newIds = tasks.map((t) => t.id).filter((id) => !beforeIds.includes(id));

  assert.strictEqual(tasks[0].title, 'Ordering task B');
  assert.strictEqual(tasks[1].title, 'Ordering task A');
  // ids strictly descending across the whole page confirms real ORDER BY id
  // DESC, not just that the two new rows happen to land on top.
  for (let i = 1; i < newIds.length; i++) {
    assert.ok(newIds[i - 1] > newIds[i], 'ids must be strictly descending');
  }
});
