import { Router } from 'express'
import { SyncController } from '../controllers/sync.controller.js'

const router = Router()

router.get('/status', SyncController.getStatus)
router.get('/export', SyncController.exportAll)
router.post('/import', SyncController.importAll)
router.post('/link', SyncController.linkProfile)
router.get('/profile/:code', SyncController.getProfile)

export default router
