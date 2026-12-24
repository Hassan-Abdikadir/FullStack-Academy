import AppError from './AppError.js';

class ValidationError extends AppError {
  constructor(message = 'Invalid input data') {
    super(message, 400);
  }
}

export default ValidationError;
