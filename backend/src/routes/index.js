import { Router } from 'express'
import authRoutes from './auth.routes.js'
import jointRoutes from './joint.routes.js'
import pushRoutes from './push.routes.js'
import transactionRoutes from './transaction.routes.js'
import budgetRoutes from './budget.routes.js'
import categoryRoutes from './category.routes.js'
import walletRoutes from './wallet.routes.js'
import webhookRoutes from './webhook.routes.js'
import networkRoutes from './network.routes.js'
import noteRoutes from './note.routes.js'
import settingRoutes from './setting.routes.js'
import syncRoutes from './sync.routes.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/joint', jointRoutes)
router.use('/push', pushRoutes)
router.use('/transactions', transactionRoutes)
router.use('/budgets', budgetRoutes)
router.use('/categories', categoryRoutes)
router.use('/wallet', walletRoutes)
router.use('/notes', noteRoutes)
router.use('/settings', settingRoutes)
router.use('/sync', syncRoutes)
router.use('/gastos', webhookRoutes)
router.use('/network-info', networkRoutes)

export default router
