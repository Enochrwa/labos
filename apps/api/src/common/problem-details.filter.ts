import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { ProblemDetails } from '@labos/shared';

interface ValidationIssue {
  path: string;
  message: string;
  code?: string;
}

/** Turns every error into an RFC 9457 problem details response. Internal details never leak. */
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request & { id?: string | number }>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let detail: string | undefined;
    let code: string | undefined;
    let errors: ValidationIssue[] | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        detail = body;
      } else if (body && typeof body === 'object') {
        const obj = body as Record<string, unknown>;
        code = typeof obj.code === 'string' ? obj.code : undefined;
        if (Array.isArray(obj.errors)) errors = obj.errors as ValidationIssue[];
        if (typeof obj.message === 'string') detail = obj.message;
        else if (Array.isArray(obj.message)) detail = obj.message.join('; ');
      }
    } else {
      this.logger.error(
        exception instanceof Error ? (exception.stack ?? exception.message) : String(exception),
      );
    }

    const title = HttpStatus[status]?.replace(/_/g, ' ').toLowerCase() ?? 'error';
    const problem: ProblemDetails = {
      type: 'about:blank',
      title: title.charAt(0).toUpperCase() + title.slice(1),
      status,
      detail: status >= 500 ? undefined : detail,
      instance: req.originalUrl,
      requestId: req.id !== undefined ? String(req.id) : undefined,
      code,
      errors,
    };

    res.status(status).type('application/problem+json').json(problem);
  }
}
