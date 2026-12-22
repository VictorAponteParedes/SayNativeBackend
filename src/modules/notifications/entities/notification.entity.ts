import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';

export enum NotificationType {
  MISSED_CALL = 'missedCall',
  COINS_EARNED = 'coinsEarned',
  NEW_MESSAGE = 'newMessage',
  STREAK_BONUS = 'streakBonus',
  REPORT_UPDATED = 'reportUpdated',
  SYSTEM = 'system',
}

export enum NotificationCategory {
  CALLS = 'calls',
  COINS = 'coins',
  SOCIAL = 'social',
}

export interface NotificationMetadata {
  partnerId?: string;
  partnerName?: string;
  partnerAvatar?: string;
  callId?: string;
  roomId?: string;
  coinsAmount?: number;
  ratePerMinute?: number;
  durationMinutes?: number;
  isAudio?: boolean;
}

@Entity('notifications')
@Index(['userId', 'isRead'])
export class NotificationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column({
    type: 'varchar',
    length: 40,
    default: NotificationType.SYSTEM,
  })
  type: NotificationType;

  @Column({
    type: 'varchar',
    length: 20,
    default: NotificationCategory.SOCIAL,
  })
  category: NotificationCategory;

  @Column({ type: 'varchar', length: 160 })
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: NotificationMetadata | null;

  @Column({ type: 'boolean', default: false })
  isRead: boolean;

  @Column({ type: 'timestamp with time zone', nullable: true })
  readAt: Date | null;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
