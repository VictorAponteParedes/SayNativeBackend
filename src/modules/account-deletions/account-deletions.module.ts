import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeletedAccountEntity } from './entities/deleted-account.entity';
import { UserEntity } from '../users/entities/user.entity';
import { AccountDeletionsService } from './services/account-deletions.service';
import { AccountDeletionsController } from './controllers/account-deletions.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DeletedAccountEntity, UserEntity])],
  controllers: [AccountDeletionsController],
  providers: [AccountDeletionsService],
  exports: [AccountDeletionsService],
})
export class AccountDeletionsModule {}
