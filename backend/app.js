import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { FRONTEND_URL, NODE_ENV } from './config/config.js';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import parkingRoutes from './routes/parkingRoutes.js';
import iotRoutes from './routes/iotRoutes.js';
import facultyRoutes from './routes/facultyRoutes.js';
import queryRoutes from './routes/queryRoutes.js';
import teamsRoutes from './routes/teamsRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

/** CORS: origin from env; in non-production allow all if FRONTEND_URL not set. */
const corsOrigin = FRONTEND_URL || (NODE_ENV !== 'production' ? true : false);
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/parking', parkingRoutes);
app.use('/api/iot', iotRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/queries', queryRoutes);
app.use('/api/teams', teamsRoutes);

app.use(errorHandler);

export default app;
