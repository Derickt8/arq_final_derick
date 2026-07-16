import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  Index,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { ApplicationsSchema } from './applications.schema';
import { PermissionsSchema } from './permissions.schema';
import { UserRolesSchema } from './usersRoles.schema';

@Entity('roles', {
  schema: 'security',
})
@Index('css_idx_role_name', ['name'])
export class RolesSchema {
  @PrimaryGeneratedColumn('uuid', {
    name: 'id',
  })
  id: string;

  @Column({ name: 'idApplication', type: 'uuid', nullable: false })
  idApplication: string;

  @ManyToOne(() => ApplicationsSchema, (application) => application.modules, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'idApplication' })
  application: ApplicationsSchema;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description?: string;

  @Column({
    name: 'status',
    type: 'varchar',
    length: 1,
    nullable: true,
    default: 'A',
  })
  status: string;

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

  @OneToMany(() => PermissionsSchema, (permission) => permission.role)
  permissions: PermissionsSchema[];

  @OneToMany(() => UserRolesSchema, (userRole) => userRole.role)
  userRoles: UserRolesSchema[];
}
