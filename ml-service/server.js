import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { PORT, NODE_ENV, isProduction } from './config.js';
import routes from './routes.js';
import { init as initPrediction } from './prediction.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan(isProduction ? 'short' : 'dev'));

app.use('/api', routes);

initPrediction();

app.listen(PORT, () => {
  console.log(`ML service running on port ${PORT} (${NODE_ENV || 'development'})`);
});
