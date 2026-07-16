import axios, { AxiosResponse } from 'axios';
import { Injectable, Logger } from '@nestjs/common';
import * as https from 'https';
@Injectable()
export class ProvidersHttp {
  logger = new Logger('ProvidersHttp logs');
  async get(
    url: string,
    params?: any,
    headers?: any,
    configs?: any,
  ): Promise<any> {
    try {
      const agent = new https.Agent({ rejectUnauthorized: false });
      const response: AxiosResponse = await axios.get(url, {
        params,
        headers,
        ...configs,
        httpsAgent: agent,
      });
      return response.data;
    } catch (error) {
      this.logger.error(error);
    }
  }

  async post(
    url: string,
    data: any,
    headers?: any,
    configs?: any,
  ): Promise<any> {
    try {
      const agent = new https.Agent({ rejectUnauthorized: false });
      const response: AxiosResponse = await axios.post(url, data, {
        headers,
        httpsAgent: agent, // Añadir el agente HTTPS
        ...configs,
      });
      return response.data;
    } catch (error) {
      this.logger.error(error);
    }
  }
  async put(
    url: string,
    data: any,
    headers?: any,
    configs?: any,
  ): Promise<any> {
    try {
      const response: AxiosResponse = await axios.put(url, data, {
        headers,
        ...configs,
      });
      return response.data;
    } catch (error) {
      this.logger.error(error);
    }
  }
}
