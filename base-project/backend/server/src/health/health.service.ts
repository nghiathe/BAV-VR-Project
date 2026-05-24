import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  /** Liveness: không gọi DB, trả về ngay. Dùng cho load balancer / k8s livenessProbe */
  ping() {
    return { ok: true, timestamp: new Date().toISOString() };
  }

  /** Health cơ bản: kiểm tra DB + uptime */
  async getHealth() {
    const dbOk = await this.checkDatabase();
    return {
      status: dbOk ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
    };
  }

  /** Health chi tiết: từng service (database, ...) */
  async getDetailedHealth() {
    const dbOk = await this.checkDatabase();
    return {
      status: dbOk ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      services: {
        database: { status: dbOk ? 'healthy' : 'unhealthy' },
      },
    };
  }

  private async checkDatabase(): Promise<boolean> {
    const timeoutMs = 5000;
    try {
      const query = this.prisma.$queryRawUnsafe('SELECT 1');
      const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('DB timeout')), timeoutMs),
      );
      await Promise.race([query, timeout]);
      return true;
    } catch {
      return false;
    }
  }
}
