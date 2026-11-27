import { describe, expect, it } from 'vitest';
import { createUserSchema, paginationQuerySchema } from '@ivy/ledger';

describe('@ivy/ledger', () => {
  it('validates createUserSchema and applies default role', () => {
    const parsed = createUserSchema.parse({
      name: '  Ada Lovelace ',
      email: 'ada@example.com',
    });

    expect(parsed).toEqual({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      role: 'member',
    });
  });

  it('rejects invalid email in createUserSchema', () => {
    const result = createUserSchema.safeParse({
      name: 'Ada',
      email: 'not-an-email',
    });

    expect(result.success).toBe(false);
  });

  it('coerces pagination defaults', () => {
    expect(paginationQuerySchema.parse({})).toEqual({ page: 1, limit: 20 });
  });
});
