import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import { superAdminMiddleware } from '@/middlewares/superadmin'
import * as walletController from './wallet.controller'

const router = Router()
const adminRouter = Router({ mergeParams: true })

// User routes
router.get('/balance', authMiddleware, walletController.getBalance)
router.get('/transactions', authMiddleware, walletController.getTransactions)
router.get('/withdrawals', authMiddleware, walletController.getWithdrawals)
router.post('/withdraw', authMiddleware, walletController.withdraw)
router.get('/rates', walletController.getRates)

// Webhook route (No auth, public endpoint for RazorpayX)
router.post('/webhook', walletController.payoutWebhook)

// Admin routes
adminRouter.get('/pending', authMiddleware, superAdminMiddleware, walletController.adminGetPending)
adminRouter.post('/:id/approve', authMiddleware, superAdminMiddleware, walletController.adminApprove)
adminRouter.post('/:id/reject', authMiddleware, superAdminMiddleware, walletController.adminReject)

export { adminRouter }
export default router
