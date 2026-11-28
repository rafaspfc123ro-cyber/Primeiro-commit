import { Router } from 'express'
import { BudgetController } from '../controllers/budget.controller.js'

const router = Router()

router.get('/', BudgetController.getAll)
router.put('/:category', BudgetController.upsert)
router.put('/', BudgetController.upsertBatch)

export default router
