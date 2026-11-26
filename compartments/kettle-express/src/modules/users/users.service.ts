import type { CreateUserInput, UserDto } from '@ivy/ledger';
import { desc, eq, users, type IvyDatabase, type UserRecord } from '@ivy/cellar';
import { HttpError } from '../../common/errors/http-error.js';

function toUserDto(record: UserRecord): UserDto {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export interface UsersServicePort {
  list(): Promise<{ data: UserDto[]; meta: { total: number } }>;
  findById(id: string): Promise<UserDto>;
  create(input: CreateUserInput): Promise<UserDto>;
  remove(id: string): Promise<void>;
}

export class UsersService implements UsersServicePort {
  constructor(private readonly db: IvyDatabase) {}

  async list(): Promise<{ data: UserDto[]; meta: { total: number } }> {
    const rows = await this.db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));

    return {
      data: rows.map(toUserDto),
      meta: { total: rows.length },
    };
  }

  async findById(id: string): Promise<UserDto> {
    const [row] = await this.db.select().from(users).where(eq(users.id, id));
    if (!row) {
      throw new HttpError(404, `User ${id} not found`, 'USER_NOT_FOUND');
    }
    return toUserDto(row);
  }

  async create(input: CreateUserInput): Promise<UserDto> {
    try {
      const [created] = await this.db
        .insert(users)
        .values({
          name: input.name,
          email: input.email.toLowerCase(),
          role: input.role,
        })
        .returning();

      if (!created) {
        throw new Error('Failed to insert user record');
      }

      return toUserDto(created);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code: unknown }).code === '23505'
      ) {
        throw new HttpError(
          409,
          `User with email ${input.email} already exists`,
          'EMAIL_CONFLICT',
        );
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const [deleted] = await this.db
      .delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id });

    if (!deleted) {
      throw new HttpError(404, `User ${id} not found`, 'USER_NOT_FOUND');
    }
  }
}
