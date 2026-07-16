import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    Index,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    OneToMany,
} from 'typeorm';
import {CompanySchema} from './company.schema';
import {ModuleSchema} from './modules.schema';
import {LegalContentSchema} from "./legalContent.schema";

@Entity('applications', {
    schema: 'security',
})
@Index('css_idx_app_name', ['name'], {unique: true})
export class ApplicationsSchema {
    @PrimaryGeneratedColumn('uuid', {
        name: 'id',
    })
    id: string;

    @Column({name: 'idCompany', type: 'uuid', nullable: false})
    idCompany: string;

    @ManyToOne(() => CompanySchema, (company) => company.applications)
    @JoinColumn({name: 'idCompany'})
    company: CompanySchema;

    @Column({name: 'name', type: 'varchar', length: 255})
    name: string;

    @Column({name: 'alias', type: 'varchar', length: 50})
    alias: string;

    @Column({name: 'description', type: 'text'})
    description: string;

    @Column({name: 'settings', type: 'jsonb', nullable: true})
    settings: Record<string, any>;

    @Column({name: 'status', type: 'varchar', length: 1, default: 'A'})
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

    @OneToMany(() => ModuleSchema, (module) => module.application)
    modules: ModuleSchema[];

    @OneToMany(() => LegalContentSchema, (legalContent) => legalContent.application)
    legalContents: LegalContentSchema[];
}
