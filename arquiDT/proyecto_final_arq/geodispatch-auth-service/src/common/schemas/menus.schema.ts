import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ModuleSchema } from './modules.schema';
import { PermissionsSchema } from './permissions.schema';

@Entity('menu', { schema: 'security' })
export class MenusSchema {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
  id: string;

  @Column({ name: 'idModule', type: 'uuid', nullable: false })
  idModule: string;

  @ManyToOne(() => ModuleSchema, (module) => module.menus, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'idModule' })
  module: ModuleSchema;

  @Column({ name: 'idParentMenu', type: 'uuid', nullable: true })
  idParentMenu: string;

  @ManyToOne(() => MenusSchema, (menu) => menu.children)
  @JoinColumn({ name: 'idParentMenu' })
  parent: MenusSchema;

  @OneToMany(() => MenusSchema, (menu) => menu.parent)
  children: MenusSchema[];

  @Column({ name: 'label', type: 'varchar', length: 255 })
  label: string;

  @Column({ name: 'alias', type: 'varchar', length: 255 })
  alias: string;

  @Column({ name: 'status', type: 'varchar', default: 'A' })
  status: string;

  @Column({
    name: 'isRegistered',
    type: 'boolean',
    nullable: true,
    default: true,
  })
  isRegistered: boolean;

  @CreateDateColumn({ name: 'createdAt', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp' })
  updatedAt: Date;
}