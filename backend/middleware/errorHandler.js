import { isProduction } from '../config/config.js';

export const errorHandler = (err, req, res, next) => {
  const status = err.status ?? err.statusCode ?? 500;

  if (!isProduction) {
    console.error(err.stack);
  } else {
    console.error(err.message || 'Internal Server Error');
  }

  const payload = {
    success: false,
    message: err.message || 'Internal Server Error',
  };
  if (!isProduction && err.stack) {
    payload.stack = err.stack;
  }

  res.status(status).json(payload);
};
