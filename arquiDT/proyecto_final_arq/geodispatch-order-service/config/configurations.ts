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
  webServices: {
    humanResources: process.env.API_HUMAN_RESOURCES
  }
}));
