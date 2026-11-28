import { Router } from 'express'
import { WebhookController } from '../controllers/webhook.controller.js'
import { requireApiKey } from '../middlewares/auth.middleware.js'

const router = Router()

router.get('/', WebhookController.getDocumentation)
router.post('/', requireApiKey, WebhookController.handleApplePayGasto)

export default router
