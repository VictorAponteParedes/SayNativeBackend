import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';

export enum AccountDeletionReason {
  PRIVACY_CONCERNS = 'privacy_concerns',
  TOO_EXPENSIVE = 'too_expensive',
  NOT_ENOUGH_USERS = 'not_enough_users',
  TECHNICAL_ISSUES = 'technical_issues',
  FOUND_ALTERNATIVE = 'found_alternative',
  TEMPORARY_BREAK = 'temporary_break',
  OTHER = 'other',
}

@Entity('deleted_accounts')
export class DeletedAccountEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /**
   * Relación opcional con la tabla users (ON DELETE SET NULL para preservar
   * la encuesta de salida y el bloqueo de 30 días aunque se borre el usuario).
   */
  @Index()
  @Column({ type: 'uuid', nullable: true })
  userId: string | null;

  @ManyToOne(() => UserEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'userId' })
  user: UserEntity | null;

  /**
   * UUID original del usuario eliminado para auditoría en el backoffice.
   */
  @Index()
  @Column({ type: 'uuid' })
  originalUserId: string;

  @Index()
  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  fullName: string | null;

  @Index()
  @Column({
    type: 'varchar',
    length: 50,
    default: AccountDeletionReason.OTHER,
  })
  reason: AccountDeletionReason;

  @Column({ type: 'text', nullable: true })
  details: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  locale: string | null;

  /**
   * Fecha exacta en la que este correo podrá volver a registrarse (deletedAt + 30 días).
   */
  @Index()
  @Column({ type: 'timestamp with time zone' })
  canReRegisterAt: Date;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  deletedAt: Date;
}
