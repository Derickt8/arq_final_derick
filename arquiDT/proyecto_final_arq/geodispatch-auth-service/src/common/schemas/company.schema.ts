import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { UsersSchema } from './users.schema';
import { ApplicationsSchema } from './applications.schema';

@Entity('company', {
  schema: 'security',
})
@Index('css_idx_company_identification', ['identification'], { unique: true })
@Index('css_idx_company_email', ['mail'], { unique: true })
export class CompanySchema {
  @PrimaryGeneratedColumn('uuid', {
    name: 'id',
  })
  id: string;

  @Column({ name: 'businessName', type: 'varchar', length: 255 })
  businessName: string;

  @Column({ name: 'identification', type: 'varchar', length: 13 })
  identification: string;

  @Column({ name: 'address', type: 'varchar', length: 500 })
  address: string;

  @Column({ name: 'mobile', type: 'varchar', length: 15, nullable: true })
  mobile: string;

  @Column({ name: 'phone', type: 'varchar', length: 15, nullable: true })
  phone: string;

  @Column({ name: 'mail', type: 'varchar', length: 150 })
  mail: string;

  @Column({ name: 'web', type: 'varchar', length: 255, nullable: true })
  web: string;

  @Column({ name: 'facebook', type: 'varchar', length: 255, nullable: true })
  facebook: string;

  @Column({ name: 'instagram', type: 'varchar', length: 255, nullable: true })
  instagram: string;

  @Column({ name: 'twitter', type: 'varchar', length: 255, nullable: true })
  twitter: string;

  @Column({ name: 'pathLogo', type: 'varchar', length: 255, nullable: true })
  pathLogo: string;

  @Column({ name: 'status', type: 'varchar', length: 1, default: true })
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

  @OneToMany(() => UsersSchema, (user) => user.company)
  users: UsersSchema[];

  @OneToMany(() => ApplicationsSchema, (application) => application.company)
  applications: ApplicationsSchema[];
}
