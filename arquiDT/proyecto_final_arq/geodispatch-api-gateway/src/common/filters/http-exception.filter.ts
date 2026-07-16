import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
@Catch()
export class AllExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionFilter.name);
  catch(exception: any, host: ArgumentsHost): any {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    let errorResponse: any = {
      message: 'Internal server error',
    };
    if (exception instanceof HttpException) {
      const errorResponseOption = exception.getResponse();
      errorResponse =
        typeof errorResponseOption === 'string'
          ? { message: errorResponseOption }
          : errorResponseOption;
    } else if (exception instanceof Error) {
      errorResponse = { message: exception.message, status };
    } else {
      // En caso de que la excepción no sea de tipo HttpException ni Error, se convierte a cadena.
      errorResponse = { message: exception.toString(), status };
    }
    this.logger.error(
      `Status ${status} Error: ${JSON.stringify(errorResponse)}`,
    );
    response.status(status).json({
      time: new Date().toISOString(),
      path: request.url,
      error: errorResponse,
    });
  }
}
