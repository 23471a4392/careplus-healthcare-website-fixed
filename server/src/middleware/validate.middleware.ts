import { Request, Response, NextFunction } from 'express';

export interface FieldRule {
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'array' | 'object';
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  enum?: readonly (string | number)[];
  isEmail?: boolean;
  isIsoDate?: boolean;
  pattern?: RegExp;
  message?: string;
}

export type ValidationSchema = Record<string, FieldRule>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateField(name: string, value: unknown, rule: FieldRule): string | null {
  const isMissing = value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

  if (isMissing) {
    return rule.required ? rule.message || `${name} is required.` : null;
  }

  if (rule.type === 'array' && !Array.isArray(value)) {
    return `${name} must be an array.`;
  }
  if (rule.type && rule.type !== 'array' && typeof value !== rule.type) {
    return `${name} must be of type ${rule.type}.`;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (rule.minLength !== undefined && trimmed.length < rule.minLength) {
      return `${name} must be at least ${rule.minLength} characters.`;
    }
    if (rule.maxLength !== undefined && trimmed.length > rule.maxLength) {
      return `${name} must be at most ${rule.maxLength} characters.`;
    }
    if (rule.isEmail && !EMAIL_RE.test(trimmed)) {
      return `${name} must be a valid email address.`;
    }
    if (rule.isIsoDate && !ISO_DATE_RE.test(trimmed)) {
      return `${name} must be formatted as YYYY-MM-DD.`;
    }
    if (rule.pattern && !rule.pattern.test(trimmed)) {
      return rule.message || `${name} format is invalid.`;
    }
  }

  if (typeof value === 'number') {
    if (Number.isNaN(value)) return `${name} must be a valid number.`;
    if (rule.min !== undefined && value < rule.min) return `${name} must be >= ${rule.min}.`;
    if (rule.max !== undefined && value > rule.max) return `${name} must be <= ${rule.max}.`;
  }

  if (rule.enum && !rule.enum.includes(value as string | number)) {
    return `${name} must be one of: ${rule.enum.join(', ')}.`;
  }

  return null;
}

export function validateBody(schema: ValidationSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const body = req.body || {};
    const errors: Array<{ field: string; message: string }> = [];

    for (const [field, rule] of Object.entries(schema)) {
      const error = validateField(field, body[field], rule);
      if (error) {
        errors.push({ field, message: error });
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        message: errors[0].message,
        errors
      });
    }

    return next();
  };
}
