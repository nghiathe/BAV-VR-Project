import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseTransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((original: unknown) => {
        if (original && typeof original === 'object' && 'success' in original && 'message' in original && 'data' in original) {
          return original;
        }
        if (original && typeof original === 'object' && Array.isArray((original as { items?: unknown[] }).items)) {
          const { items, pagination, ...rest } = original as { items: unknown[]; pagination?: unknown; [k: string]: unknown };
          const payload: Record<string, unknown> = { success: true, message: 'Success', data: items };
          if (pagination) (payload as Record<string, unknown>).meta = { pagination };
          if (Object.keys(rest).length) (payload as Record<string, unknown>).meta = { ...((payload.meta as object) || {}), ...rest };
          return payload;
        }
        return { success: true, message: 'Success', data: original ?? null };
      }),
    );
  }
}
