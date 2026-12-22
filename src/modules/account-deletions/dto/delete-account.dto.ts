import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccountDeletionReason } from '../entities/deleted-account.entity';

export class DeleteAccountDto {
  @ApiProperty({
    enum: AccountDeletionReason,
    example: AccountDeletionReason.TEMPORARY_BREAK,
    description: 'Motivo principal por el cual el usuario elimina su cuenta',
  })
  @IsEnum(AccountDeletionReason, {
    message: 'errors.account_deletions.invalid_reason',
  })
  reason: AccountDeletionReason;

  @ApiPropertyOptional({
    example: 'Me gustaría regresar cuando tenga más tiempo para practicar.',
    maxLength: 500,
    description: 'Comentarios adicionales opcionales del usuario',
  })
  @IsString({ message: 'errors.account_deletions.details_must_be_string' })
  @MaxLength(500, { message: 'errors.account_deletions.details_max_length' })
  @IsOptional()
  details?: string;
}
