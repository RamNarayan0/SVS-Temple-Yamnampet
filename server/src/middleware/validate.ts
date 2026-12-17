import { Request, Response, NextFunction } from 'express';

type ValidationRule = {
  field: string;
  required?: boolean;
  type?: 'string' | 'number' | 'email' | 'phone' | 'date';
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  message?: string;
};

export function validate(rules: ValidationRule[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: { field: string; message: string }[] = [];
    
    for (const rule of rules) {
      const value = req.body[rule.field];
      
      // Required check
      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push({ field: rule.field, message: rule.message || `${rule.field} is required` });
        continue;
      }
      
      // Skip further checks if not present and not required
      if (value === undefined || value === null || value === '') continue;
      
      // Type checks
      if (rule.type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          errors.push({ field: rule.field, message: 'Invalid email address' });
        }
      }
      
      if (rule.type === 'phone') {
        const phoneRegex = /^[+]?[\d\s-]{10,15}$/;
        if (!phoneRegex.test(value)) {
          errors.push({ field: rule.field, message: 'Invalid phone number' });
        }
      }
      
      if (rule.type === 'number') {
        const num = Number(value);
        if (isNaN(num)) {
          errors.push({ field: rule.field, message: `${rule.field} must be a number` });
        } else {
          if (rule.min !== undefined && num < rule.min) {
            errors.push({ field: rule.field, message: `${rule.field} must be at least ${rule.min}` });
          }
          if (rule.max !== undefined && num > rule.max) {
            errors.push({ field: rule.field, message: `${rule.field} must be at most ${rule.max}` });
          }
        }
      }
      
      if (rule.type === 'string' || !rule.type) {
        if (typeof value === 'string') {
          if (rule.minLength && value.length < rule.minLength) {
            errors.push({ field: rule.field, message: `${rule.field} must be at least ${rule.minLength} characters` });
          }
          if (rule.maxLength && value.length > rule.maxLength) {
            errors.push({ field: rule.field, message: `${rule.field} must be at most ${rule.maxLength} characters` });
          }
        }
      }
      
      if (rule.type === 'date') {
        const dateVal = new Date(value);
        if (isNaN(dateVal.getTime())) {
          errors.push({ field: rule.field, message: 'Invalid date format' });
        }
      }
      
      if (rule.pattern && !rule.pattern.test(value)) {
        errors.push({ field: rule.field, message: rule.message || `${rule.field} format is invalid` });
      }
    }
    
    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
        },
        errors,
      });
      return;
    }
    
    next();
  };
}

/** Sanitize string input to prevent XSS */
export function sanitize(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}