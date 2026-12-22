import 'dotenv/config';
import mongoose from 'mongoose';

export default async function connectDB() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/blog';
  await mongoose.connect(mongoUri);
  console.log('MongoDB connected');
}
