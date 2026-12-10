import { Injectable } from '@nestjs/common';

export interface HealthResponse {
  status: 'ok';
  message: string;
  timestamp: string;
}

@Injectable()
export class AppService {
  getHealth(): HealthResponse {
    return {
      status: 'ok',
      message: 'Hello from NestJS',
      timestamp: new Date().toISOString(),
    };
  }
}
