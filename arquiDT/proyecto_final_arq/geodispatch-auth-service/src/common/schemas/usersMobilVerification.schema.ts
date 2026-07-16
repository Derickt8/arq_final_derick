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

@Entity('user_mobile_verification', { schema: 'security' })
@Index(['idUser'])
@Index(['status'])
@Index(['reviewedBy'])
export class UserMobileVerificationSchema {
    @PrimaryGeneratedColumn('uuid', { name: 'id' })
    id: string;

    @Column({ name: 'idUser', type: 'uuid' })
    idUser: string;

    @ManyToOne(() => UsersSchema, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    })
    @JoinColumn({ name: 'idUser' })
    user: UsersSchema;

    @Column({ name: 'identification', type: 'varchar', length: 20 })
    identification: string;

    @Column({ name: 'selfieDocumentViewUrl', type: 'varchar', length: 500 })
    selfieDocumentViewUrl: string;

    @Column({ name: 'selfieDocumentDownloadUrl', type: 'varchar', length: 500 })
    selfieDocumentDownloadUrl: string;

    @Column({ name: 'selfieDocumentImageUrl', type: 'varchar', length: 500 })
    selfieDocumentImageUrl: string;

    @Column({
        name: 'status',
        type: 'varchar',
        length: 30,
        default: 'UNDER_REVIEW',
    })
    status: string;

    @Column({ name: 'rejectionReason', type: 'text', nullable: true })
    rejectionReason?: string;

    @Column({ name: 'reviewedBy', type: 'uuid', nullable: true })
    reviewedBy?: string;

    @ManyToOne(() => UsersSchema, {
        nullable: true,
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
    })
    @JoinColumn({ name: 'reviewedBy' })
    reviewedByUser?: UsersSchema;

    @Column({ name: 'reviewedAt', type: 'timestamp', nullable: true })
    reviewedAt?: Date;

    @CreateDateColumn({ name: 'createdAt', type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp' })
    updatedAt: Date;
}