import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';
import { RolesSchema } from './roles.schema';

@Entity('roles_by_user', { schema: 'security' })
@Index(['idUser', 'idRole'], { unique: true })
export class UserRolesSchema {
    @PrimaryGeneratedColumn('uuid', { name: 'id' })
    id: string;

    @Column({ name: 'idUser', type: 'uuid' })
    idUser: string;

    @ManyToOne('UsersSchema', (user: any) => user.userRoles, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'idUser' })
    user: any;

    @Column({ name: 'idRole', type: 'uuid' })
    idRole: string;

    @ManyToOne(() => RolesSchema, (role) => role.userRoles, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'idRole' })
    role: RolesSchema;

    @Column({ name: 'status', type: 'varchar', length: 1, default: 'A' })
    status: string;

    @CreateDateColumn({ name: 'createdAt', type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp' })
    updatedAt: Date;
}