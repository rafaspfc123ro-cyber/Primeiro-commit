import { Router } from 'express'
import { BudgetController } from '../controllers/budget.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

router.use(requireAuth)
router.get('/', BudgetController.getAll)
router.put('/:category', BudgetController.upsert)
router.put('/', BudgetController.upsertBatch)

export default router
