import { Router } from 'express'
import transactionRoutes from './transaction.routes.js'
import budgetRoutes from './budget.routes.js'
import categoryRoutes from './category.routes.js'
import walletRoutes from './wallet.routes.js'
import webhookRoutes from './webhook.routes.js'
import networkRoutes from './network.routes.js'

const router = Router()

router.use('/transactions', transactionRoutes)
router.use('/budgets', budgetRoutes)
router.use('/categories', categoryRoutes)
router.use('/wallet', walletRoutes)
router.use('/gastos', webhookRoutes)
router.use('/network-info', networkRoutes)

export default router
