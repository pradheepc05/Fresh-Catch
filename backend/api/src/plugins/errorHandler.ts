import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

export function fastifyErrorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (error instanceof ZodError) {
    return reply.code(400).send({
      success: false,
      message: 'Validation failed',
      errors: error.flatten().fieldErrors,
    });
  }

  const statusCode = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;
  if (statusCode >= 500) {
    request.log.error(error, 'Unhandled API error');
  }

  return reply.code(statusCode).send({
    success: false,
    message: statusCode >= 500 ? 'Internal Server Error' : error.message,
  });
}
