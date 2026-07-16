export interface IEnvironment {
  api: {
    typeEnvironment: boolean;
    port: number;
    timeout: number;
    appUrl: string;
    privateKey: string;
    certificateSsl: string;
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
  webServices: {
    sendMail: {
      url: string;
      idTypeNotification: string;
      idStatus: string;
      subjectPageWeb: string;
      subjectResetPassword: string;
      mailProvider: string;
      mailProviderAuth: string;
      cco: string;
      destinationName: string;
      destinationNamePass: string;
      templatePageWeb: string;
      templateMail: string;
    };
    contifico: {
      urlCustomers: string;
      token: string;
    };
  };
}
