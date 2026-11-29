import { Router } from 'express'
import { SyncController } from '../controllers/sync.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

router.get('/status', SyncController.getStatus)
router.get('/export', requireAuth, SyncController.exportAll)
router.post('/import', requireAuth, SyncController.importAll)
router.post('/link', requireAuth, SyncController.linkProfile)
router.get('/profile/:code', requireAuth, SyncController.getProfile)

export default router
