import { z } from 'zod';
import {
  createItemResponseSchema,
  createListResponseSchema,
} from '../common.js';

export const userRoleSchema = z.enum(['admin', 'member']);
export type UserRole = z.infer<typeof userRoleSchema>;

export const userSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2).max(100),
  email: z.string().email(),
  role: userRoleSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type UserDto = z.infer<typeof userSchema>;

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters'),
  email: z.string().trim().email('Please provide a valid email address'),
  role: userRoleSchema.default('member'),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = createUserSchema.partial();
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const userListResponseSchema = createListResponseSchema(userSchema);
export type UserListResponse = z.infer<typeof userListResponseSchema>;

export const userItemResponseSchema = createItemResponseSchema(userSchema);
export type UserItemResponse = z.infer<typeof userItemResponseSchema>;
