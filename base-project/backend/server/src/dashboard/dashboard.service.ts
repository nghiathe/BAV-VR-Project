import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Dashboard stats from self-tracked PageView records.
 * Alternative: integrate Google Analytics (GA4) or Cloudflare Analytics API
 * to pull metrics server-side and avoid storing visits in your DB.
 */
@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async recordView(path: string, virtualRoomId?: string) {
    await this.prisma.pageView.create({
      data: {
        path: path.slice(0, 512),
        virtualRoomId: virtualRoomId || null,
      },
    });
  }

  /** Admin: aggregate stats (UTC day/week). */
  async getStats() {
    const now = new Date();
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const startOfWeek = new Date(startOfToday);
    const day = startOfWeek.getUTCDay();
    const diff = day === 0 ? -6 : 1 - day;
    startOfWeek.setUTCDate(startOfWeek.getUTCDate() + diff);
    startOfWeek.setUTCHours(0, 0, 0, 0);

    const [totalVisits, visitsToday, visitsThisWeek, mostViewed, recent] = await Promise.all([
      this.prisma.pageView.count(),
      this.prisma.pageView.count({ where: { createdAt: { gte: startOfToday } } }),
      this.prisma.pageView.count({ where: { createdAt: { gte: startOfWeek } } }),
      this.getMostViewedRoom(),
      this.getRecentActivity(10),
    ]);

    return {
      totalVisits,
      visitsToday,
      visitsThisWeek,
      mostViewedRoomName: mostViewed?.name ?? null,
      mostViewedRoomVisits: mostViewed?.count ?? 0,
      recentActivity: recent,
    };
  }

  private async getMostViewedRoom() {
    const rows = await this.prisma.pageView.groupBy({
      by: ['virtualRoomId'],
      where: { virtualRoomId: { not: null } },
      _count: { virtualRoomId: true },
      orderBy: { _count: { virtualRoomId: 'desc' } },
      take: 1,
    });
    if (rows.length === 0) return null;
    const room = await this.prisma.virtualRoom.findUnique({
      where: { id: rows[0].virtualRoomId! },
      select: { name: true },
    });
    return room ? { name: room.name, count: rows[0]._count.virtualRoomId } : null;
  }

  private async getRecentActivity(limit: number) {
    const views = await this.prisma.pageView.findMany({
      where: { virtualRoomId: { not: null } },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: { virtualRoom: { select: { name: true } } },
    });
    return views.map((v) => ({
      roomName: v.virtualRoom?.name ?? '—',
      time: v.createdAt.toISOString(),
    }));
  }
}
