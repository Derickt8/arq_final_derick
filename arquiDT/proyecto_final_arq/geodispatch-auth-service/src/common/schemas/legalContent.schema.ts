import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    Index,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { ApplicationsSchema } from './applications.schema';

@Entity('legal_content', {
    schema: 'security',
})
@Index('css_idx_lega_apli_type_lang_status', ['idApplication', 'type', 'language', 'status'], {
    unique: true,
    where: `"status" = 'A'`,
})
@Index('css_idx_lega_apli', ['idApplication'])
@Index('css_idx_lega_type', ['type'])
@Index('css_idx_lega_lang', ['language'])
export class LegalContentSchema {
    @PrimaryGeneratedColumn('uuid', {
        name: 'id',
    })
    id: string;

    @Column({ name: 'idApplication', type: 'uuid', nullable: false })
    idApplication: string;

    @ManyToOne(() => ApplicationsSchema)
    @JoinColumn({ name: 'idApplication' })
    application: ApplicationsSchema;

    @Column({ name: 'type', type: 'varchar', length: 50 })
    type: string;

    @Column({ name: 'title', type: 'varchar', length: 255 })
    title: string;

    @Column({ name: 'content', type: 'text' })
    content: string;

    @Column({
        name: 'version',
        type: 'varchar',
        length: 20,
        default: '1.0.0',
    })
    version: string;

    @Column({
        name: 'language',
        type: 'varchar',
        length: 10,
        default: 'es',
    })
    language: string;

    @Column({
        name: 'publishedAt',
        type: 'timestamp',
        nullable: true,
    })
    publishedAt?: Date;

    @Column({
        name: 'status',
        type: 'varchar',
        length: 1,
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
}