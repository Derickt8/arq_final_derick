import { registerAs } from '@nestjs/config';

export default registerAs('environments', () => ({
  api: {
    port: Number(process.env.API_PORT),
    timeout: Number(process.env.API_TIMEOUT),
    appUrl: process.env.APP_URL,
    privateKey: process.env.PRIVATE_KEY_SSL,
    certificateSsl: process.env.CERTIFICATE_SSL,
    caSsl: process.env.CA_SSL,
    ldap: process.env.LDAP,
  },
  jwt: {
    salt: Number(process.env.SALT_PASSWORD),
    secret: process.env.JWT_SECRET,
    expiresIn: Number(process.env.EXPIRES_IN),
  },
  databases: {
    postgres: {
      dialect: process.env.POSTGRES_DIALECT,
      host: process.env.POSTGRES_HOST,
      port: Number(process.env.POSTGRES_PORT),
      username: process.env.POSTGRES_USERNAME,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
      schema: process.env.POSTGRES_SCHEMA,
    },
  },
  settings: {
      statuses: {
          statusActive: process.env.STATUS_ACTIVE,
          statusUnderReview: process.env.STATUS_UNDER_REVIEW,
          statusApproved: process.env.STATUS_APPROVED,
          statusReject: process.env.STATUS_REJECTED,
          statusNotSent: process.env.STATUS_NOT_SENT,
      },
      firebase: {
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientMail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY,
      },
      googleDrive:{
          googleServiceClient: process.env.GOOGLE_SERVICE_ACCOUNT_CLIENT_EMAIL,
          googleServicePrivate: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
          googleDriveRoot: process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID,
          pathDrive: process.env.PATH_DRIVE,
          pathDriveProfile: process.env.PATH_DRIVE_PROFILE,
      },
  }
}));
