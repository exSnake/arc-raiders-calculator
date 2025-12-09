import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

export const errorHandler = (
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) => {
  request.log.error(error);

  // Zod validation errors
  if (error instanceof ZodError) {
    return reply.status(400).send({
      success: false,
      error: 'Validation error',
      details: error.errors,
    });
  }

  // Prisma errors
  if (error.message.includes('Unique constraint')) {
    return reply.status(409).send({
      success: false,
      error: 'Resource already exists',
      message: error.message,
    });
  }

  if (error.message.includes('Foreign key constraint')) {
    return reply.status(400).send({
      success: false,
      error: 'Invalid reference',
      message: error.message,
    });
  }

  // Default error response
  const statusCode = error.statusCode || 500;
  return reply.status(statusCode).send({
    success: false,
    error: error.message || 'Internal server error',
  });
};
