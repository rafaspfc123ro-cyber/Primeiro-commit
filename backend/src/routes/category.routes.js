import { Router } from 'express'
import { CategoryController } from '../controllers/category.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

router.use(requireAuth)
router.get('/', CategoryController.getAll)
router.post('/', CategoryController.create)
router.put('/:label', CategoryController.update)
router.delete('/:label', CategoryController.remove)

export default router
