export interface IEnvironment {
    api: {
        typeEnvironment: boolean;
        port: number;
        timeout: number;
        appUrl: string;
        privateKey: string;
        certificateSsl: string;
        caSsl: string;
    };
    jwt: {
        salt: number;
        secret: string;
        expiresIn: string;
    };
    databases: {
        mongoDb: {
            uri: string;
            database: string;
        };
        postgres: {
            dialect: string;
            host: string;
            port: number;
            username: string;
            password: string;
            schema: string;
            database: string;
            dockerPort: number;
        };
    };
    settings: {
        statuses: {
            statusActive: string;
            statusUnderReview: string;
            statusApproved: string;
            statusReject: string;
            statusNotSent: string;
        };
        firebase: {
            projectId: string;
            clientMail: string;
            privateKey: string;
        };
        googleDrive: {
            googleServiceClient: string;
            googleServicePrivate: string;
            googleDriveRoot: string;
            pathDrive: string;
            pathDriveProfile: string;
        },
    };
}
