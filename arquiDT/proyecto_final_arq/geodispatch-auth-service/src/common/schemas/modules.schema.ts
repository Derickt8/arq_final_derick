import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  Index,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { MenusSchema } from './menus.schema';
import { ApplicationsSchema } from './applications.schema';

@Entity('modules', {
  schema: 'security',
})
@Index('css_idx_module_app_alias', ['idApplication', 'alias'], { unique: true })
@Index('css_idx_module_app_name', ['idApplication', 'name'], { unique: true })
export class ModuleSchema {
  @PrimaryGeneratedColumn('uuid', { name: 'id' })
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

  @Column({ name: 'alias', type: 'varchar', length: 255 })
  alias: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'status', type: 'varchar', default: 'A' })
  status: string;

  @Column({
    name: 'isRegistered',
    type: 'boolean',
    nullable: true,
    default: true,
  })
  isRegistered: boolean;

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

  @OneToMany(() => MenusSchema, (menu) => menu.module)
  menus: MenusSchema[];
}
