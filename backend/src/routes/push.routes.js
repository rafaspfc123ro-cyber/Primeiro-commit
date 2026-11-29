import { Router } from 'express'
import { PushController } from '../controllers/push.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

router.use(requireAuth)
router.get('/vapid-public-key', PushController.getPublicKey)
router.get('/status', PushController.getStatus)
router.post('/subscribe', PushController.subscribe)
router.post('/unsubscribe', PushController.unsubscribe)

export default router
