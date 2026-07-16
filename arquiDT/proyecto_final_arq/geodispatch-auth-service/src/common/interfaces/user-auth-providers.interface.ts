export interface IUserAuthProvider {
    id?: string;
    idUser: string;
    provider: 'local' | 'firebase_email' | 'google' | 'apple';
    providerUid?: string;
    passwordHash?: string;
    emailVerified?: boolean;
    isEnabled?: boolean;
    lastLoginAt?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}