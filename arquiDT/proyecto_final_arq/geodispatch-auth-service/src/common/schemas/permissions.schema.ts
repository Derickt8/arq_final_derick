import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RolesSchema } from './roles.schema';

@Entity('permissions', {
  schema: 'security',
})
export class PermissionsSchema {
  @PrimaryGeneratedColumn('uuid', {
    name: 'id',
  })
  id: string;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({
    name: 'module',
    type: 'varchar',
    length: 255,
    default: 'POA_MODULE',
  })
  module: string;

  @Column({ name: 'action', type: 'text', array: true, default: '{}' })
  action: string[];

  @Column({ name: 'idRole', type: 'uuid', nullable: false })
  idRole: string;

  @ManyToOne(() => RolesSchema, (role) => role.permissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'idRole' })
  role: RolesSchema;

  @Column({ name: 'status', type: 'varchar', length: 1, default: 'A' })
  status: string;

  @Column({ name: 'type', type: 'varchar', length: 50, default: 'MENU_ACCESS' })
  type: string;

  @CreateDateColumn({
    name: 'createdAt',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updatedAt',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
