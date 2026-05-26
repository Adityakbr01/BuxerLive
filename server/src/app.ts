import cors from 'cors'
import express from 'express'
import morgan from 'morgan'
import session from 'express-session'
import passport from '@/configs/passport'
import authRoutes from '@/modules/auth/auth.route'
import { errorHandler } from '@/middlewares/errorMiddleware'

const app: express.Application = express()

app.use(cors({ origin: '*', credentials: true }))
app.use(morgan('dev'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use(session({ secret: 'buxarlive-session', resave: false, saveUninitialized: false }))
app.use(passport.initialize())
app.use(passport.session())

app.use('/api/auth', authRoutes)

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() })
})

app.use(errorHandler)

export default app
