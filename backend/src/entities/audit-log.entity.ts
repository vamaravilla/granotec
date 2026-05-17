import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'audit_logs' })
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ type: 'nvarchar', length: 100 })
  action: string;

  @Column({ type: 'nvarchar', length: 100 })
  entity: string;

  @Column({ name: 'entity_id' })
  entityId: number;

  @Column({ name: 'old_value', type: 'nvarchar', length: 'max', nullable: true })
  oldValue: string | null;

  @Column({ name: 'new_value', type: 'nvarchar', length: 'max', nullable: true })
  newValue: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime2' })
  createdAt: Date;

  @ManyToOne(() => User, (user) => user.auditLogs, { onDelete: 'NO ACTION' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
