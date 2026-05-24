import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/** Prisma UUID columns only accept valid UUIDs or null. Use this to avoid P2023. */
const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
function asUuidOrNull(value: string | undefined | null): string | undefined {
  if (value == null || value === '') return undefined;
  return UUID_REGEX.test(value) ? value : undefined;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(data: {
    userId?: string;
    action: string;
    entityType?: string;
    entityId?: string;
    details?: Record<string, unknown>;
  }): Promise<void> {
    try {
      const userId = asUuidOrNull(data.userId);
      const entityId = asUuidOrNull(data.entityId);
      await this.prisma.auditLog.create({
        data: {
          ...(userId !== undefined && { userId }),
          action: data.action,
          entityType: data.entityType,
          ...(entityId !== undefined && { entityId }),
          details: (data.details ?? {}) as object,
        },
      });
    } catch (e) {
      console.error('Audit log failed:', e);
    }
  }

  async logLogin(
    userId: string,
    loginType: 'admin_login' | 'user_login',
    additionalData?: { success?: boolean; failureReason?: string },
  ): Promise<void> {
    await this.log({
      userId,
      action: loginType,
      entityType: 'USER',
      entityId: userId,
      details: {
        success: additionalData?.success ?? true,
        failureReason: additionalData?.failureReason,
      },
    });
  }
}
