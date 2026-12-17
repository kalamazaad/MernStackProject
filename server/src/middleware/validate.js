import mongoose from 'mongoose';
import { AppError } from './errorHandler.js';

const ALLOWED_STATUSES = ['todo', 'in-progress', 'done'];
const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];

export function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new AppError(`Invalid ${paramName}: "${value}"`, 400));
    }
    return next();
  };
}

export function validateTaskPayload(isUpdate = false) {
  return (req, _res, next) => {
    const { title, description, status, priority, dueDate } = req.body || {};
    const errors = [];

    if (!isUpdate || title !== undefined) {
      if (typeof title !== 'string' || title.trim().length < 3) {
        errors.push('Title is required and must be at least 3 characters.');
      } else if (title.trim().length > 120) {
        errors.push('Title must not exceed 120 characters.');
      }
    }

    if (description !== undefined && (typeof description !== 'string' || description.length > 1000)) {
      errors.push('Description must be a string up to 1000 characters.');
    }

    if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
      errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
    }

    if (priority !== undefined && !ALLOWED_PRIORITIES.includes(priority)) {
      errors.push(`Priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}.`);
    }

    if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
      if (typeof dueDate !== 'string') {
        errors.push('dueDate must be a YYYY-MM-DD date string.');
      } else {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate.trim());
        if (!match) {
          errors.push('dueDate must use YYYY-MM-DD format.');
        } else {
          const year = Number(match[1]);
          const month = Number(match[2]);
          const day = Number(match[3]);
          const check = new Date(Date.UTC(year, month - 1, day));
          if (
            check.getUTCFullYear() !== year ||
            check.getUTCMonth() + 1 !== month ||
            check.getUTCDate() !== day
          ) {
            errors.push('dueDate must be a valid calendar date.');
          }
        }
      }
    }

    if (errors.length > 0) {
      return next(new AppError('Invalid task payload', 400, errors));
    }

    return next();
  };
}
