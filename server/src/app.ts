import cors from 'cors'
import express from 'express'
import authRoutes from '@/modules/auth/auth.route'
import newsRoutes, { adminRouter as adminNewsRoutes } from '@/modules/news/news.router'
import userRoutes from '@/modules/user/user.router'
import adminUserRoutes from '@/modules/user/adminUser.route'
import badgesRoutes from '@/modules/badges/badges.router'
import referralRoutes from '@/modules/referral/referral.router'
import walletRoutes, {
  adminRouter as adminWalletRoutes,
} from '@/modules/wallet/wallet.router'
import commentsRoutes from '@/modules/comments/comments.router'
import pollsRoutes, {
  adminRouter as adminPollsRoutes,
} from '@/modules/polls/polls.router'
import citizenRoutes, {
  adminRouter as adminCitizenRoutes,
} from '@/modules/citizen/citizen.router'
import reportRoutes, {
  adminRouter as adminReportRoutes,
} from '@/modules/report/report.router'

import uploadRoutes from '@/modules/upload/upload.router'
import { requestLogger } from '@/middlewares/requestLogger'
import { errorHandler } from '@/middlewares/errorMiddleware'

const app: express.Application = express()

app.use(cors({ origin: '*', credentials: true }))
app.use(requestLogger)
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Register application routes
app.use('/api/auth', authRoutes)
app.use('/api/news', newsRoutes)
app.use('/api/user', userRoutes)
app.use('/api/badges', badgesRoutes)
app.use('/api/referral', referralRoutes)
app.use('/api/wallet', walletRoutes)
app.use('/api/comments', commentsRoutes)
app.use('/api/polls', pollsRoutes)
app.use('/api/citizen', citizenRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/upload', uploadRoutes)

// Register admin routes
app.use('/api/admin/news', adminNewsRoutes)
app.use('/api/admin/wallet', adminWalletRoutes)
app.use('/api/admin/polls', adminPollsRoutes)
app.use('/api/admin/citizen', adminCitizenRoutes)
app.use('/api/admin/reports', adminReportRoutes)
app.use('/api/admin/users', adminUserRoutes)

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() })
})

app.use(errorHandler)

export default app
