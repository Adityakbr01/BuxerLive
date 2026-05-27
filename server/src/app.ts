import cors from 'cors'
import express from 'express'
import authRoutes from '@/modules/auth/auth.route'
import newsRoutes, { adminRouter as adminNewsRoutes } from '@/modules/news/news.router'
import { requestLogger } from '@/middlewares/requestLogger'
import { errorHandler } from '@/middlewares/errorMiddleware'

const app: express.Application = express()

app.use(cors({ origin: '*', credentials: true }))
app.use(requestLogger)
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/news', newsRoutes)
app.use('/api/admin/news', adminNewsRoutes)

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() })
})

app.use(errorHandler)

export default app
