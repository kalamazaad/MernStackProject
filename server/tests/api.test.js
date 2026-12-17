import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { ensureSeedData } from '../src/services/seedService.js';

let mongod;
let app;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
  await ensureSeedData();
  app = createApp();
});

after(async () => {
  await disconnectDB();
  if (mongod) {
    await mongod.stop();
  }
});

describe('TaskFlow API', () => {
  it('GET /api/health returns service ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'taskflow-api');
  });

  it('GET /api/tasks returns seeded tasks and accurate summary stats', async () => {
    const res = await request(app).get('/api/tasks');
    assert.equal(res.status, 200);
    assert.equal(res.body.tasks.length, 4);
    assert.equal(res.body.stats.total, 4);
    assert.equal(res.body.stats.done, 1);
    assert.equal(res.body.stats.inProgress, 1);
    assert.equal(res.body.stats.todo, 2);
  });

  it('POST /api/tasks validates input and creates a task', async () => {
    const invalid = await request(app)
      .post('/api/tasks')
      .send({ title: 'ab', priority: 'urgent' });
    assert.equal(invalid.status, 400);
    assert.ok(Array.isArray(invalid.body.details));

    const badDate = await request(app)
      .post('/api/tasks')
      .send({ title: 'Check invalid calendar date', dueDate: '2026-02-30' });
    assert.equal(badDate.status, 400);

    const boolDate = await request(app)
      .post('/api/tasks')
      .send({ title: 'Check non-string dueDate', dueDate: false });
    assert.equal(boolDate.status, 400);

    const created = await request(app)
      .post('/api/tasks')
      .send({
        title: 'Write unit tests for Task API',
        description: 'Verify CRUD, filtering, and validation responses.',
        status: 'in-progress',
        priority: 'high',
        dueDate: '2026-12-20',
      });
    assert.equal(created.status, 201);
    assert.equal(created.body.task.title, 'Write unit tests for Task API');
    assert.equal(created.body.task.priority, 'high');
  });

  it('GET /api/tasks filters by status, priority, and search query', async () => {
    const res = await request(app).get('/api/tasks?status=in-progress&search=unit+tests');
    assert.equal(res.status, 200);
    assert.equal(res.body.tasks.length, 1);
    assert.match(res.body.tasks[0].title, /unit tests/i);
  });

  it('PATCH and DELETE /api/tasks/:id update, handle invalid IDs, and delete tasks', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'Temporary test task', priority: 'low' });
    const id = created.body.task._id;

    const badId = await request(app).patch('/api/tasks/not-an-object-id').send({ status: 'done' });
    assert.equal(badId.status, 400);

    const updated = await request(app)
      .patch(`/api/tasks/${id}`)
      .send({ status: 'done', priority: 'medium' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.task.status, 'done');
    assert.equal(updated.body.task.priority, 'medium');

    const deleted = await request(app).delete(`/api/tasks/${id}`);
    assert.equal(deleted.status, 200);

    const missing = await request(app).delete(`/api/tasks/${id}`);
    assert.equal(missing.status, 404);
  });
});
