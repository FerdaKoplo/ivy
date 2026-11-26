import { Router } from 'express';
import {
  createUserSchema,
  type CreateUserInput,
  type UserItemResponse,
  type UserListResponse,
} from '@ivy/ledger';
import {
  validateBody,
  validateUuidParam,
} from '../../common/middleware/validate.js';
import type { UsersServicePort } from './users.service.js';

export function createUsersRouter(usersService: UsersServicePort): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const payload: UserListResponse = await usersService.list();
    res.json(payload);
  });

  router.get('/:id', validateUuidParam('id'), async (req, res) => {
    const user = await usersService.findById(String(req.params.id));
    const payload: UserItemResponse = { data: user };
    res.json(payload);
  });

  router.post('/', validateBody(createUserSchema), async (req, res) => {
    const user = await usersService.create(req.body as CreateUserInput);
    const payload: UserItemResponse = { data: user };
    res.status(201).json(payload);
  });

  router.delete('/:id', validateUuidParam('id'), async (req, res) => {
    await usersService.remove(String(req.params.id));
    res.status(204).send();
  });

  return router;
}
