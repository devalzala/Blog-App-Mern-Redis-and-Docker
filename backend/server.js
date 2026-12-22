import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import redisClient from './redisClient.js';
import connectDB from './db/connectDB.js';
import postRoutes from './routes/postRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import mongoose from 'mongoose';

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.get('/', (_req, res) => res.json({ message: 'Welcome to the Blog API' }));
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use(notFound);
app.use(errorHandler);

async function start() {
  await connectDB();
  await redisClient.connect();
  app.listen(port, () => console.log(`Backend listening on port ${port}`));
}

start().catch((error) => {
  console.error('Backend startup failed:', error);
  process.exit(1);
});

async function shutdown() {
  await Promise.allSettled([mongoose.disconnect(), redisClient.quit()]);
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
