import {
  Controller,
  Get,
  Post,
  Body,
  Headers,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse as SwaggerResponse,
} from '@nestjs/swagger';
import { I18nService } from 'nestjs-i18n';
import { SupportService } from '../services/support.service';
import { CreateSupportTicketDto } from '../dto/create-support-ticket.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Public } from '../../../common/decorators/public.decorator';
import { UserEntity } from '../../users/entities/user.entity';

@ApiTags('Ayuda y Soporte (Support)')
@Public()
@Controller('support')
export class SupportController {
  constructor(
    private readonly supportService: SupportService,
    private readonly i18n: I18nService,
  ) {}

  @Post('tickets')
  @ApiOperation({ summary: 'Crear una consulta o ticket de soporte' })
  @SwaggerResponse({ status: 201, description: 'Ticket creado exitosamente.' })
  async createTicket(
    @Body() dto: CreateSupportTicketDto,
    @CurrentUser() user?: UserEntity,
    @Headers('x-user-id') userId?: string,
    @Headers('accept-language') lang = 'es',
  ) {
    const targetUserId = user?.id || userId;
    if (!targetUserId) {
      throw new BadRequestException(
        await this.i18n.t('errors.support.missing_user_id', { lang }),
      );
    }

    return await this.supportService.createTicket(targetUserId, dto, lang);
  }

  @Get('tickets/me')
  @ApiOperation({ summary: 'Listar los tickets de soporte del usuario actual' })
  @SwaggerResponse({ status: 200, description: 'Lista de tickets del usuario.' })
  async getMyTickets(
    @CurrentUser() user?: UserEntity,
    @Headers('x-user-id') userId?: string,
    @Headers('accept-language') lang = 'es',
  ) {
    const targetUserId = user?.id || userId;
    if (!targetUserId) {
      throw new BadRequestException(
        await this.i18n.t('errors.support.missing_user_id', { lang }),
      );
    }

    return await this.supportService.getUserTickets(targetUserId);
  }
}
