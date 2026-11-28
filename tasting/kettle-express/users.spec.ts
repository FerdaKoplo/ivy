import { createApp } from '@kettle-express/app';
import type { UsersServicePort } from '@kettle-express/modules/users/users.service';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

describe('kettle-express', () => {
  const mockUser = {
    id: '22222222-2222-4222-8222-222222222222',
    name: 'Linus Torvalds',
    email: 'linus@example.com',
    role: 'admin' as const,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  function makeTestApp() {
    const usersService: UsersServicePort = {
      list: vi.fn().mockResolvedValue({ data: [mockUser], meta: { total: 1 } }),
      findById: vi.fn().mockResolvedValue(mockUser),
      create: vi.fn().mockResolvedValue(mockUser),
      remove: vi.fn().mockResolvedValue(undefined),
    };
    return createApp({ corsOrigin: '*', usersService });
  }

  it('responds on GET /health', async () => {
    const app = makeTestApp();
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.service).toBe('kettle-express');
  });

  it('lists users on GET /api/users', async () => {
    const app = makeTestApp();
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBe(1);
  });

  it('returns 400 with issues on invalid POST /api/users', async () => {
    const app = makeTestApp();
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'X', email: 'invalid' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.issues.length).toBeGreaterThan(0);
  });

  it('creates user on valid POST /api/users', async () => {
    const app = makeTestApp();
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'Linus Torvalds', email: 'linus@example.com', role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe('linus@example.com');
  });
});
