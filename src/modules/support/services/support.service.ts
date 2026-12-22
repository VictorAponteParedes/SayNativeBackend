import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import {
  SupportTicketEntity,
  SupportTicketStatus,
} from '../entities/support-ticket.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { CreateSupportTicketDto } from '../dto/create-support-ticket.dto';

@Injectable()
export class SupportService {
  constructor(
    @InjectRepository(SupportTicketEntity)
    private readonly ticketRepository: Repository<SupportTicketEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly i18n: I18nService,
  ) {}

  async createTicket(
    userId: string,
    dto: CreateSupportTicketDto,
    lang = 'es',
  ): Promise<SupportTicketEntity> {
    const userExists = await this.userRepository.findOne({
      where: { id: userId },
      select: { id: true },
    });

    if (!userExists) {
      throw new NotFoundException(
        await this.i18n.t('errors.support.user_not_found', { lang }),
      );
    }

    const ticket = this.ticketRepository.create({
      userId,
      category: dto.category,
      message: dto.message.trim(),
      status: SupportTicketStatus.OPEN,
      locale: lang.slice(0, 10),
    });

    return await this.ticketRepository.save(ticket);
  }

  async getUserTickets(userId: string): Promise<SupportTicketEntity[]> {
    return await this.ticketRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }
}
