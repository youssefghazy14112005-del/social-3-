import { NotificationModel, type INotificationRaw } from '../../DB/model/notification.model.js';
import { DatabaseRepository } from './base.repository.js';

class NotificationRepository extends DatabaseRepository<INotificationRaw> {
  constructor() { super(NotificationModel); }
}

export const notificationRepository = new NotificationRepository();
