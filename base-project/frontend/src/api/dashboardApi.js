/**
 * Dashboard API – record page views (public) and fetch admin stats.
 */
import { apiBase } from './apiBase.js';

const PREFIX = '/dashboard';

export const dashboardApi = {
  /** Record a page view (public, no auth). Fire-and-forget. */
  async recordView(path, virtualRoomId = null) {
    try {
      await apiBase.post(`${PREFIX}/view`, {
        path: path || '/',
        virtualRoomId: virtualRoomId || undefined,
      });
    } catch (e) {
      console.warn('Dashboard recordView failed:', e?.message);
    }
  },

  /** [Admin] Get dashboard stats. Requires auth. */
  async getStats() {
    const res = await apiBase.get(`${PREFIX}/admin/stats`);
    const raw = res?.data ?? res;
    if (!raw || typeof raw !== 'object') return null;
    return {
      totalVisits: Number(raw.totalVisits) ?? 0,
      visitsToday: Number(raw.visitsToday) ?? 0,
      visitsThisWeek: Number(raw.visitsThisWeek) ?? 0,
      mostViewedRoomName: raw.mostViewedRoomName ?? '—',
      mostViewedRoomVisits: Number(raw.mostViewedRoomVisits) ?? 0,
      recentActivity: Array.isArray(raw.recentActivity) ? raw.recentActivity : [],
    };
  },
};
