import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Headers,
  BadRequestException,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse as SwaggerResponse,
} from '@nestjs/swagger';
import { I18nService } from 'nestjs-i18n';
import { NotificationsService } from '../services/notifications.service';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Public } from '../../../common/decorators/public.decorator';
import { UserEntity } from '../../users/entities/user.entity';

@ApiTags('Notificaciones y Actividad (Notifications)')
@Public()
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly i18n: I18nService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Listar las notificaciones del usuario actual' })
  @SwaggerResponse({ status: 200, description: 'Lista de notificaciones.' })
  async getNotifications(
    @Query('category') category?: string,
    @CurrentUser() user?: UserEntity,
    @Headers('x-user-id') userId?: string,
    @Headers('accept-language') lang = 'es',
  ) {
    const targetUserId = user?.id || userId;
    if (!targetUserId) {
      throw new BadRequestException(
        await this.i18n.t('errors.notifications.missing_user_id', { lang }),
      );
    }
    return await this.notificationsService.findForUser(targetUserId, category);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Contar notificaciones no leídas del usuario' })
  async getUnreadCount(
    @CurrentUser() user?: UserEntity,
    @Headers('x-user-id') userId?: string,
    @Headers('accept-language') lang = 'es',
  ) {
    const targetUserId = user?.id || userId;
    if (!targetUserId) {
      throw new BadRequestException(
        await this.i18n.t('errors.notifications.missing_user_id', { lang }),
      );
    }
    return await this.notificationsService.getUnreadCount(targetUserId);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Marcar todas las notificaciones como leídas' })
  async markAllAsRead(
    @CurrentUser() user?: UserEntity,
    @Headers('x-user-id') userId?: string,
    @Headers('accept-language') lang = 'es',
  ) {
    const targetUserId = user?.id || userId;
    if (!targetUserId) {
      throw new BadRequestException(
        await this.i18n.t('errors.notifications.missing_user_id', { lang }),
      );
    }
    return await this.notificationsService.markAllAsRead(targetUserId);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Marcar una notificación específica como leída' })
  async markAsRead(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user?: UserEntity,
    @Headers('x-user-id') userId?: string,
    @Headers('accept-language') lang = 'es',
  ) {
    const targetUserId = user?.id || userId;
    if (!targetUserId) {
      throw new BadRequestException(
        await this.i18n.t('errors.notifications.missing_user_id', { lang }),
      );
    }
    return await this.notificationsService.markAsRead(targetUserId, id, lang);
  }
}
