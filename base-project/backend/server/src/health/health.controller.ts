import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HealthService } from './health.service';
import { Public } from '../auth/public.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  /** Liveness: trả về 200 ngay, không gọi DB. Dùng cho Docker/load balancer. */
  @Get('ping')
  @Public()
  @ApiOperation({ summary: 'Liveness check (ping)' })
  @ApiResponse({ status: 200, description: 'Server đang chạy' })
  ping() {
    return this.healthService.ping();
  }

  /** Health cơ bản: status + uptime + DB. Trả 503 nếu DB lỗi. */
  @Get()
  @Public()
  @ApiOperation({ summary: 'Health check (status + DB)' })
  @ApiResponse({ status: 200, description: 'Trạng thái server và database OK' })
  @ApiResponse({ status: 503, description: 'Database không kết nối được' })
  async check() {
    const result = await this.healthService.getHealth();
    if (result.status !== 'healthy') {
      throw new HttpException(result, HttpStatus.SERVICE_UNAVAILABLE);
    }
    return result;
  }

  /** Health chi tiết: từng service (DB, ...). Trả 503 nếu DB lỗi. */
  @Get('detailed')
  @Public()
  @ApiOperation({ summary: 'Health chi tiết (từng service)' })
  @ApiResponse({ status: 200, description: 'Chi tiết từng dịch vụ OK' })
  @ApiResponse({ status: 503, description: 'Một hoặc nhiều dịch vụ lỗi' })
  async detailed() {
    const result = await this.healthService.getDetailedHealth();
    if (result.status !== 'healthy') {
      throw new HttpException(result, HttpStatus.SERVICE_UNAVAILABLE);
    }
    return result;
  }
}
