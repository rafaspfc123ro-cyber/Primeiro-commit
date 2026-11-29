import { Router } from 'express'
import { SettingController } from '../controllers/setting.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

router.use(requireAuth)
router.get('/', SettingController.getAll)
router.put('/', SettingController.update)

export default router
