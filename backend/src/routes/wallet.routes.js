import { Router } from 'express'
import { WalletController } from '../controllers/wallet.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

router.use(requireAuth)
router.get('/', WalletController.getAll)
router.post('/', WalletController.create)
router.delete('/:id', WalletController.remove)

export default router
