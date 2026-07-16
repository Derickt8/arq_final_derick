import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    BeforeInsert,
    BeforeUpdate,
} from 'typeorm';
import { IsNotEmpty, IsOptional, IsNumber, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

@Entity('orders', { schema: 'orders' })
export class OrderSchema {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'uuid' })
    @IsNotEmpty()
    customerId: string;

    @Column({ type: 'uuid' })
    @IsNotEmpty()
    addressId: string;

    @Column({ type: 'varchar', length: 50, default: 'PENDING' })
    @IsNotEmpty()
    status: string; // PENDING, ASSIGNED, DISPATCHED, DELIVERED, CANCELLED

    @Column({ type: 'varchar', length: 150, nullable: true })
    @IsOptional()
    @IsString()
    @Transform(({ value }) => value?.trim())
    driverName?: string;

    @Column({ type: 'numeric', precision: 12, scale: 8, nullable: true })
    @IsOptional()
    @IsNumber()
    latitude?: number;

    @Column({ type: 'numeric', precision: 12, scale: 8, nullable: true })
    @IsOptional()
    @IsNumber()
    longitude?: number;

    @Column({ type: 'numeric', precision: 10, scale: 2 })
    @IsNotEmpty()
    @IsNumber()
    totalPrice: number;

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
        this.driverName = this.driverName?.trim();
        if (!this.status) {
            this.status = 'PENDING';
        }
    }
}
