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
import { UsersSchema } from './users.schema';

@Entity('user_auth_provider', { schema: 'security' })
@Index(['idUser', 'provider'], { unique: true })
@Index(['provider', 'providerUid'], { unique: true })
export class UserAuthProviderSchema {
    @PrimaryGeneratedColumn('uuid', { name: 'id' })
    id: string;

    @Column({ name: 'idUser', type: 'uuid' })
    idUser: string;

    @ManyToOne(() => UsersSchema, (user) => user.authProviders, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'idUser' })
    user: UsersSchema;

    @Column({ name: 'provider', type: 'varchar', length: 50 })
    provider: string; // local | firebase_email | google | apple

    @Column({ name: 'providerUid', type: 'varchar', length: 255, nullable: true })
    providerUid: string;

    @Column({ name: 'fcmToken', type: 'varchar', length: 500, nullable: true })
    fcmToken: string;

    @Column({
        name: 'passwordHash',
        type: 'varchar',
        length: 255,
        nullable: true,
        select: false,
    })
    passwordHash: string;

    @Column({ name: 'emailVerified', type: 'boolean', default: false })
    emailVerified: boolean;

    @Column({ name: 'isEnabled', type: 'boolean', default: true })
    isEnabled: boolean;

    @Column({ name: 'lastLoginAt', type: 'timestamp', nullable: true })
    lastLoginAt: Date;

    @CreateDateColumn({ name: 'createdAt', type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp' })
    updatedAt: Date;
}