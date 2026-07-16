import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    BeforeInsert,
    BeforeUpdate,
} from 'typeorm';
import { IsNotEmpty, IsBoolean, IsOptional, IsNumber } from 'class-validator';
import { Transform } from 'class-transformer';

@Entity('address', { schema: 'addresses' })
export class AddressSchema {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    @IsNotEmpty()
    idUser: string;

    @Column({ type: 'varchar', length: 500 })
    @IsNotEmpty()
    @Transform(({ value }) => value?.trim())
    address: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    @IsOptional()
    @Transform(({ value }) => value?.trim())
    addressAs?: string;

    @Column({ type: 'varchar', length: 300, nullable: true })
    @IsOptional()
    @Transform(({ value }) => value?.trim())
    landmark?: string;

    @Column({ type: 'varchar', length: 150, nullable: true })
    @IsOptional()
    @Transform(({ value }) => value?.trim())
    locality?: string;

    @Column({ type: 'numeric', precision: 12, scale: 8, nullable: true })
    @IsOptional()
    @IsNumber()
    latitude?: number;

    @Column({ type: 'numeric', precision: 12, scale: 8, nullable: true })
    @IsOptional()
    @IsNumber()
    longitude?: number;

    @Column({ type: 'boolean', default: false })
    @IsBoolean()
    isDefault: boolean;

    @Column({ type: 'varchar', length: 1, default: 'A' })
    @IsNotEmpty()
    status: string;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;

    @Column({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
        onUpdate: 'CURRENT_TIMESTAMP',
    })
    updatedAt: Date;

    @BeforeInsert()
    @BeforeUpdate()
    normalizeData() {
        this.address = this.address?.trim();
        this.addressAs = this.addressAs?.trim();
        this.landmark = this.landmark?.trim();
        this.locality = this.locality?.trim();

        if (!this.status) {
            this.status = 'A';
        }
    }
}
