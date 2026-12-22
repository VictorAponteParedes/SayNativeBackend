import {
  Controller,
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
import { AccountDeletionsService } from '../services/account-deletions.service';
import { DeleteAccountDto } from '../dto/delete-account.dto';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Public } from '../../../common/decorators/public.decorator';
import { UserEntity } from '../../users/entities/user.entity';

@ApiTags('Eliminación de Cuenta (Account Deletions)')
@Public()
@Controller('account-deletions')
export class AccountDeletionsController {
  constructor(
    private readonly accountDeletionsService: AccountDeletionsService,
    private readonly i18n: I18nService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Eliminar la cuenta del usuario guardando encuesta y bloqueo de 30 días',
  })
  @SwaggerResponse({
    status: 201,
    description: 'Cuenta eliminada y registrada en deleted_accounts.',
  })
  async deleteAccount(
    @Body() dto: DeleteAccountDto,
    @CurrentUser() user?: UserEntity,
    @Headers('x-user-id') userId?: string,
    @Headers('accept-language') lang = 'es',
  ) {
    const targetUserId = user?.id || userId;
    if (!targetUserId) {
      throw new BadRequestException(
        await this.i18n.t('errors.account_deletions.missing_user_id', { lang }),
      );
    }

    return await this.accountDeletionsService.deleteUserAccount(
      targetUserId,
      dto,
      lang,
    );
  }
}
