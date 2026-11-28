import 'reflect-metadata';
import { createUserSchema } from '@ivy/ledger';
import { ZodValidationPipe } from '@kettle-nest/common/pipes/zod-validation.pipe';
import { UsersController } from '@kettle-nest/modules/users/users.controller';
import type { UsersService } from '@kettle-nest/modules/users/users.service';
import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

describe('kettle-nest', () => {
  it('validates body via ZodValidationPipe', () => {
    const pipe = new ZodValidationPipe(createUserSchema);
    expect(
      pipe.transform(
        { name: 'Grace Hopper', email: 'grace@example.com' },
        { type: 'body' },
      ),
    ).toEqual({
      name: 'Grace Hopper',
      email: 'grace@example.com',
      role: 'member',
    });

    expect(() => pipe.transform({ name: 'A', email: 'bad' }, { type: 'body' })).toThrow(
      BadRequestException,
    );
  });

  it('delegates list and create in UsersController', async () => {
    const mockUser = {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Grace Hopper',
      email: 'grace@example.com',
      role: 'admin' as const,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    const mockService = {
      list: vi.fn().mockResolvedValue({ data: [mockUser], meta: { total: 1 } }),
      create: vi.fn().mockResolvedValue(mockUser),
    } as unknown as UsersService;

    const controller = new UsersController(mockService);
    const listResult = await controller.list();
    expect(listResult.meta.total).toBe(1);

    const createResult = await controller.create({
      name: 'Grace Hopper',
      email: 'grace@example.com',
      role: 'admin',
    });
    expect(createResult.data.email).toBe('grace@example.com');
  });
});
