import { Router } from 'express'
import { CategoryController } from '../controllers/category.controller.js'

const router = Router()

router.get('/', CategoryController.getAll)
router.post('/', CategoryController.create)
router.put('/:label', CategoryController.update)
router.delete('/:label', CategoryController.remove)

export default router
