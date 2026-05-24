import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Base Project API. Use /api/docs for Swagger, /api/health for health check.';
  }
}
