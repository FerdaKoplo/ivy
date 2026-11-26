import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './modules/health/health.module';
import { UsersModule } from './modules/users/users.module';
// ivy:nest-imports

@Module({
  imports: [
    DatabaseModule,
    HealthModule,
    UsersModule,
    // ivy:nest-modules
  ],
})
export class AppModule {}
