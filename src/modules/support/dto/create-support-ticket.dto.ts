import {
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SupportTicketCategory } from '../entities/support-ticket.entity';

export class CreateSupportTicketDto {
  @ApiProperty({
    enum: SupportTicketCategory,
    example: SupportTicketCategory.COINS,
    description: 'Categoría o motivo del mensaje de soporte',
  })
  @IsEnum(SupportTicketCategory, {
    message: 'errors.support.invalid_category',
  })
  category: SupportTicketCategory;

  @ApiProperty({
    example: 'Tuve un problema con el saldo de mis monedas después de una llamada.',
    minLength: 10,
    maxLength: 1000,
    description: 'Detalle de la consulta o queja del usuario',
  })
  @IsString({ message: 'errors.support.message_must_be_string' })
  @IsNotEmpty({ message: 'errors.support.message_required' })
  @MinLength(10, { message: 'errors.support.message_min_length' })
  @MaxLength(1000, { message: 'errors.support.message_max_length' })
  message: string;
}
