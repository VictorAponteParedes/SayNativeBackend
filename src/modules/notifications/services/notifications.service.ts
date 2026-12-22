import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import {
  NotificationCategory,
  NotificationEntity,
  NotificationMetadata,
  NotificationType,
} from '../entities/notification.entity';

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  category: NotificationCategory;
  title: string;
  body: string;
  metadata?: NotificationMetadata | null;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notificationRepository: Repository<NotificationEntity>,
    private readonly i18n: I18nService,
  ) {}

  async create(input: CreateNotificationInput): Promise<NotificationEntity> {
    const notification = this.notificationRepository.create({
      userId: input.userId,
      type: input.type,
      category: input.category,
      title: input.title,
      body: input.body,
      metadata: input.metadata ?? null,
      isRead: false,
    });
    return await this.notificationRepository.save(notification);
  }

  async findForUser(
    userId: string,
    category?: string,
  ): Promise<NotificationEntity[]> {
    const where: { userId: string; category?: NotificationCategory } = {
      userId,
    };

    if (
      category === NotificationCategory.CALLS ||
      category === NotificationCategory.COINS ||
      category === NotificationCategory.SOCIAL
    ) {
      where.category = category;
    }

    return await this.notificationRepository.find({
      where,
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async getUnreadCount(userId: string): Promise<{ count: number }> {
    const count = await this.notificationRepository.count({
      where: { userId, isRead: false },
    });
    return { count };
  }

  async markAsRead(
    userId: string,
    notificationId: string,
    lang = 'es',
  ): Promise<NotificationEntity> {
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId, userId },
    });

    if (!notification) {
      throw new NotFoundException(
        await this.i18n.t('errors.notifications.not_found', { lang }),
      );
    }

    if (!notification.isRead) {
      notification.isRead = true;
      notification.readAt = new Date();
      return await this.notificationRepository.save(notification);
    }

    return notification;
  }

  async markAllAsRead(userId: string): Promise<{ updated: number }> {
    const result = await this.notificationRepository
      .createQueryBuilder()
      .update(NotificationEntity)
      .set({ isRead: true, readAt: new Date() })
      .where('userId = :userId AND isRead = false', { userId })
      .execute();

    return { updated: result.affected ?? 0 };
  }
}
