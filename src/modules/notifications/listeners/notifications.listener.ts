import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CallCompletedEvent } from '../../calls/events/call-completed.event';
import { UserEntity } from '../../users/entities/user.entity';
import {
  NotificationCategory,
  NotificationType,
} from '../entities/notification.entity';
import { NotificationsService } from '../services/notifications.service';

interface CallRejectedPayload {
  callId: string;
  callerId: string;
  receiverId: string;
  ratePerMinute?: number;
}

interface ChatMessageSentPayload {
  message: {
    id: string;
    senderId: string;
    text?: string | null;
    isAudio?: boolean;
  };
  room: {
    id: string;
    participantOneId: string;
    participantTwoId: string;
  };
}

@Injectable()
export class NotificationsListener {
  private readonly logger = new Logger(NotificationsListener.name);

  constructor(
    private readonly notificationsService: NotificationsService,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  @OnEvent('call.completed')
  async handleCallCompleted(event: CallCompletedEvent): Promise<void> {
    if (!event.coinsCharged || event.coinsCharged <= 0) return;

    try {
      const caller = await this.userRepository.findOne({
        where: { id: event.callerId },
        select: { id: true, fullName: true },
      });
      const minutes = Math.max(1, Math.ceil(event.durationSeconds / 60));

      await this.notificationsService.create({
        userId: event.receiverId,
        type: NotificationType.COINS_EARNED,
        category: NotificationCategory.COINS,
        title: `¡Ganaste ${event.coinsCharged} monedas!`,
        body: `Por tu sesión con ${caller?.fullName || 'un compañero'} (${minutes} min).`,
        metadata: {
          partnerId: event.callerId,
          partnerName: caller?.fullName || 'Compañero',
          callId: event.callId,
          coinsAmount: event.coinsCharged,
          durationMinutes: minutes,
        },
      });
    } catch (err) {
      this.logger.error('Error creando notificación de call.completed', err);
    }
  }

  @OnEvent('call.rejected')
  async handleCallRejected(payload: CallRejectedPayload): Promise<void> {
    try {
      const caller = await this.userRepository.findOne({
        where: { id: payload.callerId },
        select: { id: true, fullName: true },
      });

      await this.notificationsService.create({
        userId: payload.receiverId,
        type: NotificationType.MISSED_CALL,
        category: NotificationCategory.CALLS,
        title: `Llamada perdida de ${caller?.fullName || 'un compañero'}`,
        body: 'Intentó conectarse para una videollamada de práctica.',
        metadata: {
          partnerId: payload.callerId,
          partnerName: caller?.fullName || 'Compañero',
          callId: payload.callId,
          ratePerMinute: payload.ratePerMinute ?? 10,
        },
      });
    } catch (err) {
      this.logger.error('Error creando notificación de call.rejected', err);
    }
  }

  @OnEvent('chat.message_sent')
  async handleChatMessageSent(payload: ChatMessageSentPayload): Promise<void> {
    try {
      const { message, room } = payload;
      const recipientId =
        room.participantOneId === message.senderId
          ? room.participantTwoId
          : room.participantOneId;

      if (!recipientId) return;

      const sender = await this.userRepository.findOne({
        where: { id: message.senderId },
        select: { id: true, fullName: true },
      });

      await this.notificationsService.create({
        userId: recipientId,
        type: NotificationType.NEW_MESSAGE,
        category: NotificationCategory.SOCIAL,
        title: `Nuevo mensaje de ${sender?.fullName || 'un compañero'}`,
        body: message.isAudio
          ? 'Te envió un mensaje de voz.'
          : (message.text || '').slice(0, 120),
        metadata: {
          partnerId: message.senderId,
          partnerName: sender?.fullName || 'Compañero',
          roomId: room.id,
          isAudio: Boolean(message.isAudio),
        },
      });
    } catch (err) {
      this.logger.error('Error creando notificación de chat.message_sent', err);
    }
  }
}
