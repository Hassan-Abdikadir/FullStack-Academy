import { ValidationError } from '../utils/exceptions/index.js';

export const validateUpdateUser = (req, res, next) => {
  const { email } = req.body;
  
  if (email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return next(new ValidationError('Please provide a valid email.'));
    }
  }

  next();
};
