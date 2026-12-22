import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupportTicketEntity } from './entities/support-ticket.entity';
import { UserEntity } from '../users/entities/user.entity';
import { SupportService } from './services/support.service';
import { SupportController } from './controllers/support.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SupportTicketEntity, UserEntity])],
  controllers: [SupportController],
  providers: [SupportService],
  exports: [SupportService],
})
export class SupportModule {}
