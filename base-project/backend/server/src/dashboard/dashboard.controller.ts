import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/public.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { DashboardService } from './dashboard.service';
import { RecordViewDto } from './dto/record-view.dto';

const AdminGuards = () => UseGuards(JwtAuthGuard, RolesGuard);
const AdminRoles = () => Roles('ADMIN');

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Dashboard module check' })
  ping() {
    return { ok: true, module: 'dashboard' };
  }

  @Post('view')
  @Public()
  @ApiOperation({ summary: 'Record a page view (public)' })
  @ApiResponse({ status: 201 })
  async recordView(@Body() dto: RecordViewDto) {
    await this.dashboardService.recordView(dto.path, dto.virtualRoomId);
    return { success: true };
  }

  @Get('admin/stats')
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: '[Admin] Get dashboard stats' })
  @ApiResponse({ status: 200 })
  async getStats() {
    return this.dashboardService.getStats();
  }
}
