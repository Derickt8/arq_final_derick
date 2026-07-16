import { Controller, All, Req, Res, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import axios, { Method } from 'axios';

@Controller()
export class ProxyController {
  private readonly logger = new Logger('API Gateway Proxy');

  // Mapping routes to microservices
  private readonly routesMap: Record<string, string> = {
    auth: 'http://localhost:3070',
    orders: 'http://localhost:3080',
    addresses: 'http://localhost:4000',
  };

  @All('api/v1/:service*')
  async handleProxy(@Req() req: Request, @Res() res: Response) {
    const serviceKey = req.params.service;
    const targetUrl = this.routesMap[serviceKey];

    if (!targetUrl) {
      this.logger.warn(`Ruta no mapeada para el servicio: ${serviceKey}`);
      return res.status(404).json({
        statusCode: 404,
        message: `Servicio '${serviceKey}' no encontrado en el API Gateway`,
      });
    }

    // Reconstruct target URL path
    const path = req.originalUrl.replace(`/api/v1/${serviceKey}`, '');
    const url = `${targetUrl}/api/v1/${serviceKey}${path}`;

    this.logger.log(`Proxying ${req.method} ${req.originalUrl} -> ${url}`);

    try {
      const response = await axios({
        method: req.method as Method,
        url,
        data: req.body,
        params: req.query,
        headers: {
          ...req.headers,
          host: new URL(targetUrl).host, // Override host header
        },
        validateStatus: () => true, // Don't throw errors for non-2xx statuses
      });

      // Forward headers
      Object.keys(response.headers).forEach((key) => {
        res.setHeader(key, response.headers[key]);
      });

      return res.status(response.status).send(response.data);
    } catch (error: any) {
      this.logger.error(`Error al proxyar request a ${url}: ${error.message}`);
      return res.status(502).json({
        statusCode: 502,
        message: `Error de pasarela (Bad Gateway): no se pudo conectar con el microservicio '${serviceKey}'`,
        error: error.message,
      });
    }
  }
}
