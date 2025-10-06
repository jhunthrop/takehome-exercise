import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import { createError } from './errorHandler';

export const eventSchema = Joi.object({
  timestamp: Joi.string()
    .isoDate()
    .required()
    .messages({
      'string.isoDate': 'timestamp must be a valid ISO 8601 date string',
      'any.required': 'timestamp is required'
    }),
  service: Joi.string()
    .min(1)
    .max(255)
    .required()
    .messages({
      'string.min': 'service cannot be empty',
      'string.max': 'service cannot exceed 255 characters',
      'any.required': 'service is required'
    }),
  correlationKey: Joi.string()
    .min(1)
    .max(500)
    .required()
    .messages({
      'string.min': 'correlationKey cannot be empty',
      'string.max': 'correlationKey cannot exceed 500 characters',
      'any.required': 'correlationKey is required'
    }),
  severity: Joi.string()
    .valid('INFO', 'WARN', 'ERROR', 'CRITICAL')
    .required()
    .messages({
      'any.only': 'severity must be one of: INFO, WARN, ERROR, CRITICAL',
      'any.required': 'severity is required'
    }),
  title: Joi.string()
    .min(1)
    .max(1000)
    .required()
    .messages({
      'string.min': 'title cannot be empty',
      'string.max': 'title cannot exceed 1000 characters',
      'any.required': 'title is required'
    })
});

export const eventBatchSchema = Joi.array()
  .items(eventSchema)
  .min(1)
  .max(1000)
  .required()
  .messages({
    'array.min': 'batch must contain at least 1 event',
    'array.max': 'batch cannot contain more than 1000 events',
    'any.required': 'events array is required'
  });

export function validateEventBatch(req: Request, res: Response, next: NextFunction) {
  const { error, value } = eventBatchSchema.validate(req.body);

  if (error) {
    const message = error.details.map(detail => detail.message).join(', ');
    return next(createError(`Validation error: ${message}`, 400));
  }

  req.body = value;
  next();
}

export function validateIncidentId(req: Request, res: Response, next: NextFunction) {
  const { id } = req.params;

  if (!id || typeof id !== 'string') {
    return next(createError('Invalid incident ID', 400));
  }

  // Basic UUID validation
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    return next(createError('Incident ID must be a valid UUID', 400));
  }

  next();
}