import { Router } from 'express'
import { JointController } from '../controllers/joint.controller.js'
import { requireAuth, requireMaster } from '../middlewares/auth.middleware.js'

const router = Router()

router.get('/', requireAuth, JointController.getAll)
router.post('/', requireAuth, JointController.create)
router.delete('/:id', requireAuth, requireMaster, JointController.remove)

export default router
