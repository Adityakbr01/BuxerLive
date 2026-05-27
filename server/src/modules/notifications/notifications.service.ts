import admin from 'firebase-admin'
import User from '@/modules/user/user.model'
import { logger } from '@/utils/logger'
import ENV from '@/configs/ENV'

// Initialize Firebase Admin SDK if credentials exist
let firebaseInitialized = false
try {
  if (ENV.FIREBASE_PROJECT_ID && ENV.FIREBASE_CLIENT_EMAIL && ENV.FIREBASE_PRIVATE_KEY) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: ENV.FIREBASE_PROJECT_ID,
        clientEmail: ENV.FIREBASE_CLIENT_EMAIL,
        privateKey: ENV.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    })
    firebaseInitialized = true
    logger.info('Firebase Admin SDK initialized successfully')
  } else {
    logger.warn('Firebase credentials missing. Push notifications will run in MOCK mode.')
  }
} catch (err) {
  logger.error('Failed to initialize Firebase Admin SDK', { err: String(err) })
}

export interface SendNotifPayload {
  title: string
  body: string
  data?: Record<string, string>
}

export async function sendToUser(userId: string, payload: SendNotifPayload) {
  try {
    const user = await User.findById(userId).select('fcmToken notificationPreferences')
    if (!user) {
      logger.warn(`User not found for push notification: ${userId}`)
      return
    }

    // Determine notification preference key
    const notifType = payload.data?.type || ''
    const prefKey = {
      BREAKING: 'breaking',
      BADGE_EARNED: 'badgeEarned',
      REFERRAL_SUCCESS: 'referralBonus',
      DAILY_DIGEST: 'dailyDigest',
    }[notifType] as keyof typeof user.notificationPreferences | undefined

    if (prefKey && !user.notificationPreferences[prefKey]) {
      logger.info(`User ${userId} disabled notifications of type: ${notifType}`)
      return
    }

    if (!user.fcmToken) {
      logger.info(`User ${userId} has no registered fcmToken. Simulating mock push notification:`, payload)
      return
    }

    if (firebaseInitialized) {
      await admin.messaging().send({
        token: user.fcmToken,
        notification: {
          title: payload.title,
          body: payload.body,
        },
        data: payload.data,
        android: {
          priority: 'high',
          notification: {
            icon: 'ic_notification',
            color: '#E53935',
          },
        },
        apns: {
          payload: {
            aps: {
              badge: 1,
              sound: 'default',
            },
          },
        },
      })
      logger.info(`Sent push notification to user ${userId} via FCM`)
    } else {
      logger.info(`[MOCK FCM] Sent push to user ${userId}:`, payload)
    }
  } catch (err) {
    logger.error('Error sending push notification', { userId, err: String(err) })
  }
}

export async function sendToTopic(topic: string, payload: SendNotifPayload) {
  try {
    if (firebaseInitialized) {
      await admin.messaging().send({
        topic,
        notification: {
          title: payload.title,
          body: payload.body,
        },
        data: payload.data,
      })
      logger.info(`Sent push notification to topic ${topic} via FCM`)
    } else {
      logger.info(`[MOCK FCM] Sent push to topic ${topic}:`, payload)
    }
  } catch (err) {
    logger.error('Error sending topic notification', { topic, err: String(err) })
  }
}
