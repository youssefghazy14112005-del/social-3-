import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import type { Types } from 'mongoose';
import { FIREBASE_PUSH_ENABLED } from '../../config.js';
import { notificationRepository } from '../repository/notification.repository.js';
import { getDeviceTokens } from './token.service.js';

class NotificationService {
  async login(userId: Types.ObjectId, currentDevice?: string) {
    const alert = await notificationRepository.createOne({
      recipient_id: userId, sender_id: userId, type: 'login', target_id: userId
    });
    if (!FIREBASE_PUSH_ENABLED) return;

    const devices = await getDeviceTokens(userId.toString(), currentDevice);
    if (devices.length) await this.sendToDevices(devices, alert.notification_id.toString());
  }

  async sendToDevices(tokens: string[], notificationId: string) {
    const app = getApps().find((entry) => entry.name === 'notifications')
      ?? initializeApp({ credential: applicationDefault() }, 'notifications');
    const messaging = getMessaging(app);
    for (let offset = 0; offset < tokens.length; offset += 500) {
      const result = await messaging.sendEachForMulticast({
        tokens: tokens.slice(offset, offset + 500),
        notification: { title: 'New login', body: 'Someone signed in to your account.' },
        data: { type: 'login', notification_id: notificationId }
      });
      if (result.failureCount) console.warn('Login push delivery failures:', result.failureCount);
    }
  }
}

export const notificationService = new NotificationService();
