import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  createUserSchema,
  type CreateUserInput,
  type UserItemResponse,
  type UserListResponse,
} from '@ivy/ledger';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { UsersService } from './users.service';

@Controller('api/users')
export class UsersController {
  constructor(
    @Inject(UsersService) private readonly usersService: UsersService,
  ) {}

  @Get()
  async list(): Promise<UserListResponse> {
    return this.usersService.list();
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UserItemResponse> {
    const user = await this.usersService.findById(id);
    return { data: user };
  }

  @Post()
  async create(
    @Body(new ZodValidationPipe(createUserSchema)) input: CreateUserInput,
  ): Promise<UserItemResponse> {
    const user = await this.usersService.create(input);
    return { data: user };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.usersService.remove(id);
  }
}
