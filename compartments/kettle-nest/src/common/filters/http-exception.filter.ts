import type { ApiError } from '@ivy/ledger';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

interface HttpJsonResponse {
  status(code: number): {
    json(body: unknown): void;
  };
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<HttpJsonResponse>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const raw = exception.getResponse();

      if (
        typeof raw === 'object' &&
        raw !== null &&
        ('issues' in raw || 'database' in raw)
      ) {
        response.status(status).json(raw);
        return;
      }

      const message =
        typeof raw === 'string'
          ? raw
          : typeof raw === 'object' && raw !== null && 'message' in raw
            ? String((raw as { message: unknown }).message)
            : exception.message;

      const body: ApiError = {
        statusCode: status,
        message,
      };
      response.status(status).json(body);
      return;
    }

    const body: ApiError = {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: exception instanceof Error ? exception.message : 'Internal server error',
      code: 'INTERNAL_ERROR',
    };
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json(body);
  }
}
