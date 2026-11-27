import { NotificationModel } from './model/notification.model.js';
import mongoose from 'mongoose';
import { DB_URI } from '../config.js';
export async function bootstrapDB(): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(DB_URI);
  await NotificationModel.init();
  console.log('MongoDB connected');
}
