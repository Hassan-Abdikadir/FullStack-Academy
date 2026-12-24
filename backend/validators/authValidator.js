import { ValidationError } from '../utils/exceptions/index.js';

export const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return next(new ValidationError('Name, email, and password are required.'));
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return next(new ValidationError('Please provide a valid email.'));
  }

  if (password.length < 6) {
    return next(new ValidationError('Password must be at least 6 characters long.'));
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new ValidationError('Email and password are required.'));
  }
  next();
};
