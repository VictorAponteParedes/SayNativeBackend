import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, MoreThan, Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { DeletedAccountEntity } from '../entities/deleted-account.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { DeleteAccountDto } from '../dto/delete-account.dto';

export const ACCOUNT_DELETION_COOLDOWN_DAYS = 30;

@Injectable()
export class AccountDeletionsService {
  constructor(
    @InjectRepository(DeletedAccountEntity)
    private readonly deletedAccountRepository: Repository<DeletedAccountEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly dataSource: DataSource,
    private readonly i18n: I18nService,
  ) {}

  async deleteUserAccount(
    userId: string,
    dto: DeleteAccountDto,
    lang = 'es',
  ): Promise<{
    deleted: boolean;
    email: string;
    canReRegisterAt: Date;
    cooldownDays: number;
  }> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: { id: true, email: true, fullName: true },
    });

    if (!user) {
      throw new NotFoundException(
        await this.i18n.t('errors.account_deletions.user_not_found', { lang }),
      );
    }

    const canReRegisterAt = new Date();
    canReRegisterAt.setDate(
      canReRegisterAt.getDate() + ACCOUNT_DELETION_COOLDOWN_DAYS,
    );

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const deletedRecord = queryRunner.manager.create(DeletedAccountEntity, {
        userId: user.id,
        originalUserId: user.id,
        email: user.email.toLowerCase().trim(),
        fullName: user.fullName || null,
        reason: dto.reason,
        details: dto.details?.trim() || null,
        locale: lang.slice(0, 10),
        canReRegisterAt,
      });

      await queryRunner.manager.save(deletedRecord);
      await queryRunner.manager.delete(UserEntity, { id: user.id });

      await queryRunner.commitTransaction();

      return {
        deleted: true,
        email: user.email,
        canReRegisterAt,
        cooldownDays: ACCOUNT_DELETION_COOLDOWN_DAYS,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findActiveRestrictionByEmail(
    email: string,
  ): Promise<DeletedAccountEntity | null> {
    const normalizedEmail = email.toLowerCase().trim();
    return await this.deletedAccountRepository.findOne({
      where: {
        email: normalizedEmail,
        canReRegisterAt: MoreThan(new Date()),
      },
      order: { canReRegisterAt: 'DESC' },
    });
  }
}
