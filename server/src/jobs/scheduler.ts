import cron from 'node-cron'
import News from '@/modules/news/news.model'
import User from '@/modules/user/user.model'
import { sendToTopic, sendToUser } from '@/modules/notifications/notifications.service'
import { logger } from '@/utils/logger'

/**
 * Updates trend scores for all news published in the last 48 hours
 */
async function updateTrendScores() {
  try {
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000)
    const recentNews = await News.find({ publishedAt: { $gte: cutoff } })

    for (const news of recentNews) {
      // trendScore = views * 0.5 + shares * 2.0 + comments * 1.5 + likes * 0.3
      const score =
        (news.views || 0) * 0.5 +
        (news.shares || 0) * 2.0 +
        (news.comments || 0) * 1.5 +
        (news.likes || 0) * 0.3

      news.trendScore = Math.round(score * 10) / 10 // round to 1 decimal place
      await news.save()
    }
    logger.info(`Updated trend scores for ${recentNews.length} recent news articles`)
  } catch (err) {
    logger.error('Failed to update trend scores:', { err: String(err) })
  }
}

/**
 * Sends weekly reading recaps to active readers on Sunday evening
 */
async function sendWeeklyRecaps() {
  try {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const activeUsers = await User.find({
      isActive: true,
      isBanned: false,
      'readHistory.0': { $exists: true },
    })

    for (const user of activeUsers) {
      const weeklyReadCount = user.readHistory.filter((hist) => hist.readAt >= oneWeekAgo).length

      if (weeklyReadCount > 0) {
        await sendToUser(String(user._id), {
          title: '📊 Aapka Weekly Recap!',
          body: `Aapne is hafte ${weeklyReadCount} khabarein padhi hain. Buxar ki dhadkan se aise hi jude rahein!`,
          data: { type: 'WEEKLY_RECAP' },
        })
      }
    }
    logger.info(`Dispatched weekly recaps to active users`)
  } catch (err) {
    logger.error('Failed to send weekly recaps:', { err: String(err) })
  }
}

// 1. Daily Digest at 8:00 AM IST
cron.schedule(
  '0 8 * * *',
  async () => {
    logger.info('Running Daily Digest cron job...')
    try {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
      const topNews = await News.find({ isPublished: true, publishedAt: { $gte: yesterday } })
        .sort({ views: -1 })
        .limit(5)
        .select('title')

      if (topNews.length > 0) {
        const bodyText = topNews.map((n, i) => `${i + 1}. ${n.title.substring(0, 45)}...`).join('\n')
        await sendToTopic('all', {
          title: '☀️ Aaj ki Top 5 Khabar',
          body: bodyText,
          data: { type: 'DAILY_DIGEST' },
        })
      }
    } catch (err) {
      logger.error('Daily Digest cron job failed:', { err: String(err) })
    }
  },
  { timezone: 'Asia/Kolkata' },
)

// 2. Streak Reminder at 9:00 PM IST
cron.schedule(
  '0 21 * * *',
  async () => {
    logger.info('Running Streak Reminder cron job...')
    try {
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      // Find users with active streaks who haven't logged in/visited today
      const atRiskUsers = await User.find({
        isActive: true,
        isBanned: false,
        'streak.current': { $gt: 0 },
        'streak.lastVisit': { $lt: today },
      })

      for (const user of atRiskUsers) {
        await sendToUser(String(user._id), {
          title: `🔥 ${user.streak.current}-Day Streak Khatre me hai!`,
          body: 'Aaj ek khabar padhein aur apni streak ko tootne se bachayein।',
          data: { type: 'STREAK_REMINDER' },
        })
      }
      logger.info(`Dispatched streak warnings to ${atRiskUsers.length} users`)
    } catch (err) {
      logger.error('Streak Reminder cron job failed:', { err: String(err) })
    }
  },
  { timezone: 'Asia/Kolkata' },
)

// 3. Trend Score Update every 2 hours
cron.schedule('0 */2 * * *', () => {
  logger.info('Running Trend Score Update cron job...')
  updateTrendScores()
})

// 4. Weekly Recap at 6:00 PM IST on Sunday
cron.schedule(
  '0 18 * * 0',
  () => {
    logger.info('Running Weekly Recap cron job...')
    sendWeeklyRecaps()
  },
  { timezone: 'Asia/Kolkata' },
)

logger.info('Cron jobs scheduler initialized.')

export { updateTrendScores, sendWeeklyRecaps }
