import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configurations from '../config/configurations';
import { ProxyController } from './proxy.controller';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: (() => {
        const envFileMapping: Record<string, string> = {
          staging: 'config/environment/.env.staging',
          development: 'config/environment/.env.development',
          production: 'config/environment/.env.production',
        };
        return envFileMapping[process.env.ENVIRONMENT as string] || 'config/environment/.env.development';
      })(),
      isGlobal: true,
      load: [configurations],
    }),
  ],
  controllers: [AppController, ProxyController],
  providers: [AppService],
})
export class AppModule {}
