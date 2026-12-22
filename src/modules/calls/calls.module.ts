import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CallSessionEntity } from './entities/call-session.entity';
import { UserSettingsEntity } from '../users/entities/user-settings.entity';
import { UserStatsEntity } from '../users/entities/user-stats.entity';
import { ModerationModule } from '../moderation/moderation.module';
import { CallsService } from './services/calls.service';
import { CallsController } from './controllers/calls.controller';
import { CallsGateway } from './gateways/calls.gateway';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CallSessionEntity,
      UserSettingsEntity,
      UserStatsEntity,
    ]),
    ModerationModule,
  ],
  controllers: [CallsController],
  providers: [CallsService, CallsGateway],
  exports: [CallsService],
})
export class CallsModule {}
