import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  @ApiOperation({ summary: 'Verificar salud de la pasarela API Gateway' })
  @ApiResponse({ status: 200, description: 'Estado actual del servicio' })
  checkHealth() {
    return {
      status: 'UP',
      timestamp: new Date().toISOString(),
      services: {
        gateway: 'UP',
        memory: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`,
        uptime: `${process.uptime().toFixed(0)}s`,
      },
    };
  }
}
