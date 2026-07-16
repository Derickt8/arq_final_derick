import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';
import {CompanySchema} from './company.schema';
import {UserAuthProviderSchema} from './userAuthProvider.schema';
import {UserMobileVerificationSchema} from "./usersMobilVerification.schema";

@Entity('users', {schema: 'security'})
@Index(['idCompany', 'username'], {unique: true})
@Index(['idCompany', 'mail'], {unique: true})
@Index(['idCompany', 'phoneNumber'], {unique: true})
@Index(['mobileVerificationStatus'])
@Index(['isMobileVerified'])
export class UsersSchema {
    @PrimaryGeneratedColumn('uuid', {name: 'id'})
    id: string;

    @Column({name: 'idCompany', type: 'uuid'})
    idCompany: string;

    @ManyToOne(() => CompanySchema, (company) => company.users)
    @JoinColumn({name: 'idCompany'})
    company: CompanySchema;

    @Column({name: 'idUserManager', type: 'uuid', nullable: true})
    idUserManager: string;

    @Column({name: 'username', type: 'varchar', length: 100})
    username: string;

    @Column({name: 'mail', type: 'varchar', length: 255})
    mail: string;

    @Column({name: 'firstName', type: 'varchar', length: 255})
    firstName: string;

    @Column({name: 'lastName', type: 'varchar', length: 255})
    lastName: string;

    @Column({name: 'identification', type: 'varchar', length: 13, nullable: true})
    identification: string;

    @Column({name: 'countryCode', type: 'varchar', length: 5, nullable: true})
    countryCode: string;

    @Column({name: 'phoneNumber', type: 'varchar', length: 20, nullable: true})
    phoneNumber: string;

    @Column({name: 'dateOfBirth', type: 'date', nullable: true})
    dateOfBirth?: Date;

    @Column({name: 'profilePic', type: 'varchar', length: 500, nullable: true})
    profilePic: string;

    @Column({ name: 'profilePicDriveId', nullable: true })
    profilePicDriveId?: string;

    @Column({name: 'isMobileUser', type: 'boolean', default: false})
    isMobileUser: boolean;

    @Column({name: 'isMobileVerified', type: 'boolean', default: false})
    isMobileVerified: boolean;

    @Column({
        name: 'mobileVerificationStatus',
        type: 'varchar',
        length: 30,
        default: 'NOT_SENT',
    })
    mobileVerificationStatus: string;

    @Column({name: 'mobileVerifiedAt', type: 'timestamp', nullable: true})
    mobileVerifiedAt?: Date;

    @Column({name: 'mobileVerifiedBy', type: 'uuid', nullable: true})
    mobileVerifiedBy?: string;

    @ManyToOne(() => UsersSchema, {nullable: true})
    @JoinColumn({name: 'mobileVerifiedBy'})
    mobileVerifiedByUser?: UsersSchema;

    @Column({name: 'codeTemp', type: 'varchar', length: 50, nullable: true})
    codeTemp: string;

    @ManyToOne(() => UsersSchema, {nullable: true})
    @JoinColumn({name: 'idUserManager'})
    userManager: UsersSchema;

    @Column({name: 'status', type: 'varchar', length: 1, default: 'A'})
    status: string;

    @CreateDateColumn({name: 'createdAt', type: 'timestamp'})
    createdAt: Date;

    @UpdateDateColumn({name: 'updatedAt', type: 'timestamp'})
    updatedAt: Date;

    @OneToMany('UserRolesSchema', (userRole: any) => userRole.user)
    userRoles: any[];

    @OneToMany(
        () => UserAuthProviderSchema,
        (authProvider) => authProvider.user,
    )
    authProviders: UserAuthProviderSchema[];

    @OneToMany(
        () => UserMobileVerificationSchema,
        (verification) => verification.user,
    )
    mobileVerifications: UserMobileVerificationSchema[];
}