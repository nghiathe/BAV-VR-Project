import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let info: Record<string, unknown> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as { message?: string; error?: string; [k: string]: unknown } | string;
      if (res && typeof res === 'object') {
        message = (res.message as string) || (res.error as string) || exception.message || message;
        const { message: _m, error: _e, ...rest } = res;
        if (Object.keys(rest).length) info = rest;
      } else if (typeof res === 'string') {
        message = res;
      }
    } else if (exception && typeof exception === 'object' && 'message' in exception) {
      message = (exception as Error).message || message;
    }

    const payload: Record<string, unknown> = { success: false, message };
    if (info) payload.info = info;
    if (process.env.NODE_ENV === 'development' && exception && (exception as Error).stack) {
      payload.error = (exception as Error).stack;
    }
    response.status(status).json(payload);
  }
}
